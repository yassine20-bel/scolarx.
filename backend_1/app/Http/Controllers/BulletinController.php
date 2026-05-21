<?php

namespace App\Http\Controllers;

use App\Models\Eleve;
use App\Models\Note;
use App\Models\Matiere;
use Illuminate\Http\Request;

class BulletinController extends Controller
{
    public function getBulletin($studentId)
    {
        $eleve = Eleve::with('classe')->findOrFail($studentId);
        $notes = Note::with('matiere')
                     ->where('eleve_id', $studentId)
                     ->get();

        $bulletin = $notes->map(function($note) {
            return [
                'matiere' => $note->matiere->nom_matiere,
                'coefficient' => $note->matiere->coefficient,
                'note' => $note->note,
                'points' => $note->note * $note->matiere->coefficient
            ];
        });

        $totalPoints = $bulletin->sum('points');
        $totalCoefficients = $bulletin->sum('coefficient');
        $moyenne = $totalCoefficients > 0 ? $totalPoints / $totalCoefficients : 0;

        return response()->json([
            'success' => true,
            'data' => [
                'eleve' => [
                    'nom' => $eleve->nom,
                    'prenom' => $eleve->prenom,
                    'classe' => $eleve->classe ? $eleve->classe->nom_classe : 'N/A',
                ],
                'results' => $bulletin,
                'total_points' => $totalPoints,
                'total_coefficients' => $totalCoefficients,
                'moyenne' => round($moyenne, 2),
                'mention' => $this->getMention($moyenne)
            ]
        ]);
    }

    private function getMention($moyenne)
    {
        if ($moyenne >= 16) return 'Très Bien';
        if ($moyenne >= 14) return 'Bien';
        if ($moyenne >= 12) return 'Assez Bien';
        if ($moyenne >= 10) return 'Passable';
        return 'Insuffisant';
    }
}
