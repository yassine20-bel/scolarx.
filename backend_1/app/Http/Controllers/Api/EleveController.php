<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Eleve;
use Illuminate\Http\Request;

class EleveController extends Controller
{
    public function index()
    {
        // On récupère tous les élèves avec les infos de leur classe
        $eleves = Eleve::with('classe')->get();
        return response()->json($eleves);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom' => 'required|string',
            'prenom' => 'required|string',
            'classe_id' => 'required|exists:classes,id',
        ]);

        $eleve = Eleve::create($validated);
        return response()->json($eleve, 201);
    }
}
