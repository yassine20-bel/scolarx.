<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Professeur;
use Illuminate\Support\Facades\Validator;

class ProfesseurController extends Controller
{
    /**
     * Liste tous les professeurs
     */
    public function index()
    {
        $profs = Professeur::all();
        return response()->json([
            'success' => true,
            'data' => $profs
        ]);
    }

    /**
     * Enregistrer un nouveau professeur
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nom' => 'required|string|max:50',
            'prenom' => 'required|string|max:50',
            'email' => 'required|email|unique:professeurs,email',
            'specialite' => 'nullable|string|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $prof = Professeur::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Professeur ajouté avec succès',
            'data' => $prof
        ], 201);
    }

    /**
     * Mettre à jour un professeur
     */
    public function update(Request $request, $id)
    {
        $prof = Professeur::findOrFail($id);

        $validated = $request->validate([
            'nom' => 'sometimes|required|string|max:50',
            'prenom' => 'sometimes|required|string|max:50',
            'email' => 'sometimes|required|email|unique:professeurs,email,' . $id,
            'specialite' => 'nullable|string|max:100',
        ]);

        $prof->update($validated);

        return response()->json(['success' => true, 'data' => $prof]);
    }

    /**
     * Supprimer un professeur
     */
    public function destroy($id)
    {
        $prof = Professeur::findOrFail($id);
        $prof->delete();

        return response()->json(['success' => true, 'message' => 'Professeur supprimé']);
    }
}
