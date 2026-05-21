<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Eleve;
use App\Models\Classe;
use App\Models\Professeur;
use App\Models\Presence;
use App\Models\CourseMaterial;
use App\Models\Matiere;

class DashboardController extends Controller
{
    public function stats()
    {
        try {
            // Accélération : Utilisation de variables pour éviter les appels multiples
            return response()->json([
                'success' => true,
                'stats' => [
                    'total_professeurs' => \Cache::remember('count_profs', 60, fn() => User::where('role', 'professeur')->count()),
                    'total_eleves' => \Cache::remember('count_eleves', 60, fn() => Eleve::count()),
                    'total_classes' => \Cache::remember('count_classes', 60, fn() => Classe::count()),
                    'total_matieres' => \Cache::remember('count_matieres', 60, fn() => Matiere::count()),
                    'total_absences' => \Cache::remember('count_absences', 60, fn() => Presence::where('statut', 'absent')->count()),
                    'total_materiels' => \Cache::remember('count_materiels', 60, fn() => CourseMaterial::count()),
                ],
                'recent_activities' => [
                    'last_absences' => Presence::with(['eleve', 'matiere'])->latest()->take(5)->get(),
                    'last_materials' => CourseMaterial::with(['professor', 'matiere'])->latest()->take(5)->get(),
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
