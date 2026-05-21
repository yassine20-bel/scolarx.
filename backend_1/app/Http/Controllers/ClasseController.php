<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Classe;

class ClasseController extends Controller
{
    /**
     * Liste toutes les classes
     */
    public function index()
    {
        // On utilise withCount pour récupérer l'effectif si la relation existe
        $classes = Classe::withCount('eleves')->get();

        return response()->json([
            'success' => true,
            'data' => $classes
        ], 200);
    }

    /**
     * Enregistrer une nouvelle classe
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom_classe'     => 'required|string|max:100',
            'niveau'         => 'required|string|max:50',
            'annee_scolaire' => 'required|string|max:20',
        ]);

        $classe = Classe::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Classe créée avec succès',
            'data'    => $classe
        ], 201);
    }

    /**
     * Mettre à jour une classe
     */
    public function update(Request $request, $id)
    {
        $classe = Classe::findOrFail($id);

        $validated = $request->validate([
            'nom_classe'     => 'sometimes|required|string|max:100',
            'niveau'         => 'sometimes|required|string|max:50',
            'annee_scolaire' => 'sometimes|required|string|max:20',
        ]);

        $classe->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Classe mise à jour avec succès',
            'data'    => $classe
        ], 200);
    }

    /**
     * Supprimer une classe
     */
    public function destroy($id)
    {
        $classe = Classe::findOrFail($id);
        $classe->delete();

        return response()->json([
            'success' => true,
            'message' => 'Classe supprimée avec succès'
        ], 200);
    }
}