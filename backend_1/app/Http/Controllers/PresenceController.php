<?php

namespace App\Http\Controllers;

use App\Models\Presence;
use App\Models\Eleve;
use App\Models\User;
use App\Notifications\AbsenceNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Notification;
use Carbon\Carbon;

class PresenceController extends Controller
{
    /**
     * Récupérer l'historique des présences pour une classe et une date donnée
     */
    public function index(Request $request)
    {
        $request->validate([
            'classe_id' => 'nullable|exists:classes,id',
            'matiere_id' => 'nullable|exists:matieres,id',
            'date' => 'nullable|date'
        ]);

        try {
            $query = Presence::query();

            // Chargement dynamique des relations pour éviter les erreurs
            $instance = new Presence();
            $relations = array_filter(['eleve', 'matiere', 'classe'], fn($rel) => method_exists($instance, $rel));
            if (!empty($relations)) $query->with($relations);


            if ($request->filled('classe_id')) {
                $query->where('classe_id', $request->classe_id);
            }

            if ($request->filled('date')) {
                $query->whereDate('date', Carbon::parse($request->date)->format('Y-m-d'));
            }

            if ($request->filled('matiere_id')) {
                $query->where('matiere_id', $request->matiere_id);
            }

            return response()->json(['success' => true, 'data' => $query->get()]);
        } catch (\Exception $e) {
            \Log::error("Erreur Presence index: " . $e->getMessage());

            $response = [
                'success' => false,
                'message' => 'Erreur serveur lors de la récupération des présences.'
            ];

            if (config('app.debug')) {
                $response['error_details'] = $e->getMessage();
                $response['file'] = $e->getFile();
                $response['line'] = $e->getLine();
            }

            return response()->json($response, 500);
        }
    }

    public function bulkStore(Request $request)
    {
        // 1. Vérification des droits d'accès (Permissions)
        $user = Auth::user();
        if (!$user || !in_array($user->role, ['professeur', 'admin'])) {
            return response()->json(['success' => false, 'message' => 'Accès refusé : Seuls les professeurs et administrateurs peuvent enregistrer les absences.'], 403);
        }

        // 2. Validation stricte des données (Validation des données)
        $request->validate([
            'classe_id' => 'required|exists:classes,id',
            'matiere_id' => 'required|exists:matieres,id',
            'date' => 'required|date',
            'appel' => 'required|array|min:1',
            'appel.*.eleve_id' => 'required|exists:eleves,id',
            'appel.*.statut' => 'required|in:present,absent,retard'
        ]);

        try {
            // Normalisation de la date pour éviter les décalages de fuseau horaire
            $dateParsed = Carbon::parse($request->date)->toDateString();

            DB::transaction(function () use ($request, $dateParsed) {
                $eleveIds = collect($request->appel)->pluck('eleve_id')->filter()->toArray();
                
                $elevesMap = Eleve::whereIn('id', $eleveIds)->with('parent')
                    ->get()
                    ->keyBy('id');

                // Accélération : Récupération groupée des présences existantes pour éviter les requêtes en boucle
                $existingPresences = Presence::where('matiere_id', $request->matiere_id)
                    ->where('classe_id', $request->classe_id)
                    ->whereDate('date', $dateParsed)
                    ->whereIn('eleve_id', $eleveIds)
                    ->get()
                    ->keyBy('eleve_id');

                foreach ($request->appel as $item) {
                    $eleveId = $item['eleve_id'];
                    $eleve = $elevesMap[$eleveId] ?? null;
                    if (!$eleve) continue;

                    $existingPresence = $existingPresences->get($eleveId);

                    if ($existingPresence) {
                        // Mettre à jour l'enregistrement existant
                        $existingPresence->update([
                            'statut' => $item['statut']
                            // 'classe_id' est déjà dans les critères de recherche, pas besoin de le mettre à jour
                        ]);
                    } else {
                        // Créer un nouvel enregistrement
                        Presence::create([
                            'eleve_id' => $item['eleve_id'],
                            'matiere_id' => $request->matiere_id,
                            'classe_id' => $request->classe_id,
                            'date' => $dateParsed, // La date sera stockée avec l'heure à 00:00:00 par défaut
                            'statut' => $item['statut']
                        ]);
                    }

                    // Notification automatique si l'élève est marqué absent
                    if ($item['statut'] === 'absent') {
                        try {
                            // Vérification sécurisée du parent (User model)
                            $parent = $eleve->parent;

                            if ($parent) {
                                Notification::send($parent, new AbsenceNotification($eleve, $dateParsed));
                            }

                            // Notification à la direction/administration
                            $directionUsers = User::whereIn('role', ['admin', 'direction'])->get();
                            if ($directionUsers->isNotEmpty()) {
                                Notification::send($directionUsers, new AbsenceNotification($eleve, $dateParsed));
                            }
                        } catch (\Exception $e) {
                            \Log::warning("Notification non envoyée pour l'élève {$item['eleve_id']}: " . $e->getMessage());
                        }
                    }
                }
            });

            return response()->json(['success' => true, 'message' => 'L\'appel a été enregistré avec succès.']);
        } catch (\Exception $e) {
            \Log::error("Erreur Presence bulkStore: " . $e->getMessage(), ['file' => $e->getFile(), 'line' => $e->getLine()]);
            
            return response()->json([
                'success' => false, 
                'message' => 'Une erreur interne est survenue lors de l\'enregistrement.',
                'error_debug' => config('app.debug') ? $e->getMessage() : null,
                'sql_error' => config('app.debug') && method_exists($e, 'errorInfo') ? $e->errorInfo : null
            ], 500);
        }
    }
}