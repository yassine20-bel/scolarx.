<?php

namespace App\Http\Controllers;

use App\Models\Presence;
use App\Models\Eleve;
use App\Models\Professeur;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class AbsenceController extends Controller
{
    /**
     * Liste des absences filtrée par rôle.
     * Les élèves voient leurs absences, les parents celles de leurs enfants,
     * et les professeurs/admins peuvent filtrer par classe ou élève.
     */
    public function index(Request $request)
    {
        $request->validate([
            'classe_id' => 'nullable|exists:classes,id',
            'matiere_id' => 'nullable|exists:matieres,id',
            'date' => 'nullable|date',
        ]);

        try {
            $user = Auth::user();
            
            // On cible uniquement les enregistrements de type 'absent'
            $query = Presence::with(['eleve', 'matiere', 'classe'])
                             ->where('statut', 'absent'); // Note: If you want ALL presences for AddAbsence, remove this where

            // Filtrage selon les droits et le rôle
            if ($user->role === 'eleve') {
                // Assurez-vous que la relation 'eleve' est définie dans le modèle User
                $eleve = $user->eleve;
                if (!$eleve && $user->id) {
                    $eleve = Eleve::where('user_id', $user->id)->first();
                }
                if (!$eleve) {
                    return response()->json(['success' => false, 'message' => 'Profil étudiant non trouvé pour l\'utilisateur connecté.'], 404);
                }
                $query->where('eleve_id', $eleve->id);
            } elseif ($user->role === 'parent') {
                $enfantIds = method_exists($user, 'enfants') ? $user->enfants()->pluck('eleves.id') : collect([]);
                if ($enfantIds->isEmpty()) {
                    return response()->json(['success' => false, 'message' => 'Aucun enfant trouvé pour ce parent.'], 404);
                }
                $query->whereIn('eleve_id', $enfantIds);
            } elseif ($user->role === 'professeur') {
                $professeur = $user->professeur;
                if (!$professeur && $user->email) {
                    $professeur = Professeur::where('email', $user->email)->first();
                    if ($professeur && !$professeur->user_id) {
                        $professeur->user_id = $user->id;
                        $professeur->save();
                    }
                }

                if ($professeur && method_exists($professeur, 'classes')) {
                    $professeurClassesIds = $professeur->classes->pluck('id');
                    if ($professeurClassesIds->isNotEmpty()) {
                        $query->whereIn('classe_id', $professeurClassesIds);
                    }
                }

                // Si le professeur filtre par classe_id, on applique ce filtre en plus
                if ($request->filled('classe_id')) {
                    $query->where('classe_id', $request->classe_id);
                }
            }

            // Filtres de recherche additionnels
            if ($request->filled('date')) {
                $query->whereDate('date', Carbon::parse($request->date)->toDateString());
            }

            if ($request->filled('matiere_id')) {
                $query->where('matiere_id', $request->matiere_id);
            }

            // Pagination pour de meilleures performances (PFE)
            $absences = $query->orderBy('date', 'desc')->paginate(15);

            return response()->json([
                'success' => true,
                'data' => $absences->items(),
                'meta' => [
                    'total' => $absences->total(),
                    'current_page' => $absences->currentPage(),
                    'last_page' => $absences->lastPage()
                ]
            ]);
        } catch (\Exception $e) {
            \Log::error("Erreur lors de la récupération des absences: " . $e->getMessage(), ['exception' => $e]);
            return response()->json([
                'success' => false,
                'message' => 'Une erreur est survenue lors de la récupération des absences.',
                'error_details' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Justifier une absence (Action réservée aux admins ou professeurs)
     */
    public function justify(Request $request, $id)
    {
        $user = Auth::user();
        if (!in_array($user->role, ['admin', 'professeur'])) {
            return response()->json(['success' => false, 'message' => 'Accès refusé.'], 403);
        }

        $request->validate([
            'motif' => 'required|string|max:1000',
        ]);

        $query = Presence::where('id', $id)->where('statut', 'absent');

        // Optionnel: Restriction pour les profs (uniquement leurs classes)
        if ($user->role === 'professeur' && $user->professeur) {
            // Assurez-vous que la relation 'classes' est définie dans le modèle Professeur
            if ($user->professeur->classes) {
                $query->whereIn('classe_id', $user->professeur->classes->pluck('id'));
            }
        }

        $absence = $query->firstOrFail();
        
        try {
            // Mise à jour de l'absence avec le motif de justification
            $absence->update([
                'justifie' => true, // Assurez-vous d'avoir cette colonne dans votre table 'presences'
                'commentaire' => $request->motif,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'L\'absence a été justifiée avec succès.',
                'data' => $absence
            ]);
        } catch (\Exception $e) {
            \Log::error("Erreur lors de la justification de l'absence ID {$id}: " . $e->getMessage(), ['exception' => $e]);
            return response()->json(['success' => false, 'message' => 'Une erreur est survenue lors de la justification de l\'absence.', 'error_details' => config('app.debug') ? $e->getMessage() : null], 500);
        }
    }


    /**
     * Résumé statistique des absences pour l'utilisateur connecté
     */
    public function summary()
    {
        $user = Auth::user();
        $query = Presence::where('statut', 'absent');

        if ($user->role === 'eleve') {
            $eleve = $user->eleve ?: Eleve::where('user_id', $user->id)->first();
            if ($eleve) {
                $query->where('eleve_id', $eleve->id);
            }
        }

        try {
            return response()->json([
                'success' => true,
                'stats' => [
                    'total' => $query->count(),
                    'justifiees' => (clone $query)->where('justifie', true)->count(),
                    'non_justifiees' => (clone $query)->where('justifie', false)->count(),
                ]
            ]);
        } catch (\Exception $e) {
            \Log::error("Erreur lors de la récupération du résumé des absences: " . $e->getMessage(), ['exception' => $e]);
            return response()->json([
                'success' => false,
                'message' => 'Une erreur est survenue lors de la récupération du résumé des absences.',
                'error_details' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Enregistrer une absence manuellement (Format date: DD/MM/YYYY)
     */
    public function store(Request $request)
    {
        $request->validate([
            'eleve_id' => 'required|exists:eleves,id',
            'matiere_id' => 'required|exists:matieres,id',
            'classe_id' => 'required|exists:classes,id',
            'date' => 'required|string', // Reçoit '13/05/2026'
        ]);

        try {
            // Transformation de la date du format frontend (d/m/Y) vers le format SQL (Y-m-d)
            $formattedDate = Carbon::createFromFormat('d/m/Y', $request->date)->format('Y-m-d');

            $absence = Presence::create([
                'eleve_id' => $request->eleve_id,
                'matiere_id' => $request->matiere_id,
                'classe_id' => $request->classe_id,
                'date' => $formattedDate,
                'statut' => 'absent',
                'justifie' => false
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Absence enregistrée avec succès.',
                'data' => $absence
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'enregistrement: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer une absence
     */
    public function destroy($id)
    {
        $absence = Presence::findOrFail($id);
        $absence->delete();

        return response()->json([
            'success' => true,
            'message' => 'Absence supprimée avec succès'
        ], 200);
    }
}

