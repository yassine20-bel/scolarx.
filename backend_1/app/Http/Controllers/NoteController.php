<?php

namespace App\Http\Controllers;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\Request;
use App\Models\Note;
use App\Models\Professeur;

class NoteController extends Controller
{
    // Liste des notes selon le rôle
    public function index()
    {
        $user = Auth::user();

        if ($user->role === 'eleve') {
            $eleve = $user->eleve;
            if (!$eleve && $user->id) {
                $eleve = \App\Models\Eleve::where('user_id', $user->id)->first();
            }

            if (!$eleve) {
                return response()->json(['success' => true, 'data' => []]);
            }

            $notes = Note::with('matiere')
                         ->where('eleve_id', $eleve->id)
                         ->get();
        } elseif ($user->role === 'professeur') {
            $professeur = $user->professeur;
            if (!$professeur && $user->email) {
                $professeur = Professeur::where('email', $user->email)->first();
                if ($professeur && !$professeur->user_id) {
                    $professeur->user_id = $user->id;
                    $professeur->save();
                }
            }

            if ($professeur && method_exists($professeur, 'matieres')) {
                $matiereIds = $professeur->matieres->pluck('id');
                $notes = Note::with('eleve', 'matiere')
                             ->whereIn('matiere_id', $matiereIds)
                             ->get();
            } else {
                $notes = Note::with('eleve', 'matiere')->get();
            }
        } elseif ($user->role === 'parent') {
            $enfantIds = $user->enfants()->pluck('eleves.id');
            $notes = Note::with('eleve', 'matiere')
                         ->whereIn('eleve_id', $enfantIds)
                         ->get();
        } else {
            $notes = Note::with('eleve', 'matiere')->get();
        }

        return response()->json(['success' => true, 'data' => $notes]);
    }

    // Ajouter ou modifier une note (professeur uniquement)
    public function store(Request $request)
    {
        $user = Auth::user();
        if ($user->role !== 'professeur' && $user->role !== 'admin') {
            return response()->json(['success' => false, 'message' => 'Accès interdit'], 403);
        }

        $validated = $request->validate([
            'eleve_id' => 'required|exists:eleves,id',
            'matiere_id' => 'required|exists:matieres,id',
            'note' => 'required|numeric|min:0|max:20',
        ]);

        // Vérification de sécurité pour les professeurs uniquement
        if ($user->role === 'professeur') {
            $professeur = $user->professeur;
            if (!$professeur && $user->email) {
                $professeur = Professeur::where('email', $user->email)->first();
                if ($professeur && !$professeur->user_id) {
                    $professeur->user_id = $user->id;
                    $professeur->save();
                }
            }

            if ($professeur && method_exists($professeur, 'matieres')) {
                $matiereIds = $professeur->matieres->pluck('id');
                if (!$matiereIds->contains($validated['matiere_id'])) {
                    return response()->json(['success' => false, 'message' => 'Matière non autorisée'], 403);
                }
            }
        }

        $note = Note::updateOrCreate(
            ['eleve_id' => $validated['eleve_id'], 'matiere_id' => $validated['matiere_id']],
            ['note' => $validated['note']]
        );

        return response()->json(['success' => true, 'data' => $note]);
    }

    // Modifier une note existante
    public function update(Request $request, $id)
    {
        $request->validate([
            'note' => 'required|numeric|min:0|max:20',
        ]);

        $note = Note::findOrFail($id);
        $note->update([
            'note' => $request->note
    ]);

        return response()->json(['success' => true, 'data' => $note]);
    }

    // Supprimer une note
    public function destroy($id)
    {
        $note = Note::findOrFail($id);
        $note->delete();

        return response()->json([
            'success' => true,
            'message' => 'Note supprimée avec succès'
        ], 200);
    }
}
