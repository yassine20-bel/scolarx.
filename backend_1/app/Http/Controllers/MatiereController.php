<?php

namespace App\Http\Controllers;
use Illuminate\Http\Request;
use App\Models\Matiere;

class MatiereController extends Controller
{
    /**
     * Liste toutes les matières
     */
    public function index()
    {
        $matieres = Matiere::all();
        
        return response()->json([
            'success' => true,
            'data' => $matieres
        ], 200);
    }

    /**
     * Enregistrer une nouvelle matière
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom_matiere' => 'required|string|max:100',
            'code_matiere' => 'required|string|unique:matieres,code_matiere',
            'coefficient' => 'required|numeric|min:1',
        ]);

        $matiere = Matiere::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Matière créée avec succès',
            'data' => $matiere
        ], 201);
    }

    /**
     * Afficher une matière spécifique avec ses notes
     */
    public function show($id)
    {
        // On charge aussi les notes liées si nécessaire
        $matiere = Matiere::with('notes.eleve')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $matiere
        ], 200);
    }

    /**
     * Mettre à jour une matière
     */
    public function update(Request $request, $id)
    {
        $matiere = Matiere::findOrFail($id);

        $validated = $request->validate([
            'nom_matiere' => 'string|max:100',
            'code_matiere' => 'string|unique:matieres,code_matiere,' . $id,
            'coefficient' => 'numeric|min:1',
        ]);

        $matiere->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Matière mise à jour',
            'data' => $matiere
        ]);
    }

    /**
     * Supprimer une matière
     */
    public function destroy($id)
    {
        $matiere = Matiere::findOrFail($id);
        $matiere->delete();

        return response()->json([
            'success' => true,
            'message' => 'Matière supprimée avec succès'
        ], 200);
    }
}