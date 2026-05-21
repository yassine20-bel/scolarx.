<?php

namespace App\Http\Controllers;

use App\Models\CourseMaterial;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;

class CourseMaterialController extends Controller
{
    /**
     * Liste les supports de cours (PDF, exercices, liens).
     */
    public function index(Request $request)
    {
        $query = CourseMaterial::with(['professor', 'classe', 'matiere']);

        if ($request->filled('classe_id')) {
            $query->where('classe_id', $request->classe_id);
        }

        if ($request->filled('matiere_id')) {
            $query->where('matiere_id', $request->matiere_id);
        }

        return response()->json([
            'success' => true,
            'data' => $query->latest()->get()
        ]);
    }

    /**
     * Enregistre un nouveau support de cours (Upload de PDF/Exercice).
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'url' => 'required_without:file|nullable|url',
            'file' => 'required_without:url|nullable|file|mimes:pdf,doc,docx,zip,ppt,pptx|max:20480', // Max 20MB
            'classe_id' => 'required|exists:classes,id',
            'matiere_id' => 'required|exists:matieres,id',
        ], [
            'url.required_without' => 'Le lien est requis si aucun fichier n’est fourni.',
            'file.required_without' => 'Le fichier est requis si aucun lien n’est fourni.',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $data = $request->only(['title', 'description', 'url', 'classe_id', 'matiere_id']);
        $data['professor_id'] = Auth::id();

        // Définir automatiquement le type de support
        if ($request->hasFile('file')) {
            $data['type'] = 'file';
            $data['url'] = null;
            $path = $request->file('file')->store('course_materials', 'public');
            $data['file_path'] = $path;
        } else {
            $data['type'] = 'link';
            $data['file_path'] = null;
        }

        $material = CourseMaterial::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Support de cours ajouté avec succès.',
            'data' => $material
        ], 201);
    }

    /**
     * Télécharger le PDF ou l'exercice.
     */
    public function download($id)
    {
        try {
            $material = CourseMaterial::findOrFail($id);
            \Log::info("Download attempt for material ID: {$id}", [
                'material_type' => $material->type,
                'file_path' => $material->file_path,
                'title' => $material->title
            ]);

            if ($material->type !== 'file' || !$material->file_path) {
                \Log::warning("Material is not a downloadable file", [
                    'id' => $id,
                    'type' => $material->type,
                    'file_path' => $material->file_path
                ]);
                return response()->json(['success' => false, 'message' => 'Ce document n\'est pas un fichier téléchargeable.'], 400);
            }

            if (!Storage::disk('public')->exists($material->file_path)) {
                \Log::error("File not found on server", [
                    'id' => $id,
                    'file_path' => $material->file_path,
                    'storage_path' => Storage::disk('public')->path($material->file_path)
                ]);
                return response()->json(['success' => false, 'message' => 'Fichier introuvable sur le serveur.'], 404);
            }

            \Log::info("File download successful for material ID: {$id}");
            return Storage::disk('public')->download($material->file_path, $material->title);
        } catch (\Exception $e) {
            \Log::error("Download error for material ID: {$id}", [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return response()->json(['success' => false, 'message' => 'Erreur lors du téléchargement.'], 500);
        }
    }

    public function destroy($id)
    {
        $material = CourseMaterial::findOrFail($id);
        if ($material->file_path) {
            Storage::disk('public')->delete($material->file_path);
        }
        $material->delete();
        return response()->json(['success' => true, 'message' => 'Support supprimé.']);
    }
}