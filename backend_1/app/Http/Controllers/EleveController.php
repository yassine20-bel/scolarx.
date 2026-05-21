<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Eleve;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Barryvdh\DomPDF\Facade\Pdf;

class EleveController extends Controller
{
    /**
     * Récupérer tous les élèves avec leurs relations
     */
    public function index(Request $request)
    {
        $query = Eleve::with(['classe', 'notes.matiere']);

        if ($request->filled('classe_id')) {
            $query->where('classe_id', $request->classe_id);
        }
        $eleves = $query->latest()->limit(100)->get();

        return response()->json([
            'success' => true,
            'data' => $eleves
        ], 200);
    }

    /**
     * Enregistrer un nouvel élève (Validation stricte contre les nombres/lettres mixtes)
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nom' => "required|string|max:50|regex:/^[\pL\s\-\']+$/u", // Lettres, espaces, tirets, apostrophes
            'prenom' => "required|string|max:50|regex:/^[\pL\s\-\']+$/u",
            'date_naissance' => 'required|date',
            'sexe' => 'required|in:M,F',
            'telephone' => 'required|numeric|digits:10', // Uniquement 10 chiffres
            'classe_id' => 'required|exists:classes,id',
            'adresse' => 'nullable|string|max:255',
        ], [
            'nom.regex' => 'Le nom ne doit pas contenir de chiffres.',
            'prenom.regex' => 'Le prénom ne doit pas contenir de chiffres.',
            'telephone.numeric' => 'Le téléphone doit contenir uniquement des chiffres.',
            'classe_id.exists' => 'La classe sélectionnée est invalide.',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $data = $validator->validated();
        $data['date_naissance'] = \Carbon\Carbon::parse($data['date_naissance'])->format('Y-m-d');

        try {
            $eleve = Eleve::create($data);

            return response()->json([
                'success' => true,
                'message' => 'Élève ajouté avec succès',
                'data' => $eleve
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'enregistrement en base de données.',
                'error' => $e->getMessage() // Ceci vous dira si c'est un problème de $fillable ou de SQL
            ], 500);
        }
    }

    /**
     * Afficher un élève spécifique
     */
    public function show($id)
    {
        $eleve = Eleve::with(['classe', 'notes.matiere'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $eleve
        ], 200);
    }

    /**
     * Exporter en XML (Format professionnel)
     */
    public function exportXML()
    {
        $eleves = Eleve::all();
        $xml = new \SimpleXMLElement('<eleves/>');

        foreach ($eleves as $e) {
            $eleveNode = $xml->addChild('eleve');
            $eleveNode->addChild('Nom', htmlspecialchars($e->nom));
            $eleveNode->addChild('Prenom', htmlspecialchars($e->prenom));
            $eleveNode->addChild('DateNaissance', $e->date_naissance);
            $eleveNode->addChild('Sexe', $e->sexe);
            $eleveNode->addChild('Telephone', $e->telephone);
            $eleveNode->addChild('ClasseID', $e->classe_id);
        }

        return response($xml->asXML(), 200)
            ->header('Content-Type', 'text/xml')
            ->header('Content-Disposition', 'attachment; filename="liste_stagiaires.xml"');
    }

    /**
     * Importer depuis XML avec validation des données
     */
    public function importXML(Request $request)
    {
        $request->validate(['xml' => 'required|file|mimes:xml']);
        $xml = simplexml_load_file($request->file('xml'));

        try {
            DB::transaction(function() use ($xml) {
                foreach ($xml->eleve as $e) {
                    // Validation manuelle des données XML
                    $nom = (string)$e->Nom;
                    $prenom = (string)$e->Prenom;
                    $tel = (string)$e->Telephone;

                    if (!preg_match("/^[\pL\s\-\']+$/u", $nom) || !preg_match("/^[\pL\s\-\']+$/u", $prenom)) {
                        throw new \Exception("Format invalide pour l'élève: $nom $prenom");
                    }

                    Eleve::create([
                        'nom' => $nom,
                        'prenom' => $prenom,
                        'date_naissance' => (string)$e->DateNaissance,
                        'sexe' => (string)$e->Sexe,
                        'telephone' => $tel,
                        'classe_id' => (int)$e->ClasseID,
                        'adresse' => (string)$e->Adresse ?? null,
                    ]);
                }
            });

            return response()->json(['success' => true, 'message' => 'Importation réussie'], 200);
        } catch (\Exception $ex) {
            return response()->json(['success' => false, 'message' => $ex->getMessage()], 422);
        }
    }

    /**
     * Exporter en PDF (Utilise dompdf)
     */
    public function exportPDF()
    {
        try {
            $eleves = Eleve::with('classe')->get();
            // Assure-toi de créer la vue resources/views/eleves_pdf.blade.php
            // Vérifie que la vue existe et est correctement formée.
            // Vérifie également les permissions d'écriture pour le répertoire temporaire de dompdf.
            $pdf = Pdf::loadView('eleves_pdf', compact('eleves'));
            
            return $pdf->download('liste_eleves_ofppt.pdf');
        } catch (\Exception $e) {
            \Log::error("Erreur lors de la génération du PDF des élèves: " . $e->getMessage(), ['exception' => $e]);
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la génération ou du téléchargement du PDF. Veuillez contacter l\'administrateur.',
                'error_details' => $e->getMessage() // Pour le débogage, à retirer en production
            ], 500);
        }
    }

    /**
     * Obtenir une analyse détaillée des performances d'un élève
     */
    public function performance($id)
    {
        $eleve = Eleve::with(['notes.matiere', 'presences'])->findOrFail($id);

        // Calcul des moyennes par matière
        $statsMatiere = $eleve->notes->groupBy('matiere_id')->map(function ($notes) {
            return [
                'matiere' => $notes->first()->matiere->nom_matiere,
                'moyenne' => round($notes->avg('note'), 2),
                'pourcentage' => round(($notes->avg('note') / 20) * 100, 0) . '%',
                'coefficient' => $notes->first()->matiere->coefficient,
                'nombre_evaluations' => $notes->count()
            ];
        });

        // Calcul de l'assiduité
        $totalPresences = $eleve->presences->count();
        $absences = $eleve->presences->where('statut', 'absent')->count();
        $tauxPresence = $totalPresences > 0 ? round((($totalPresences - $absences) / $totalPresences) * 100, 2) : 100;

        return response()->json([
            'success' => true,
            'data' => [
                'eleve' => $eleve->nom . ' ' . $eleve->prenom,
                'moyenne_generale' => $statsMatiere->isNotEmpty() ? round($statsMatiere->avg('moyenne'), 2) : 0,
                'assiduite' => [
                    'taux' => $tauxPresence,
                    'total_absences' => $absences
                ],
                'details_par_matiere' => $statsMatiere->values()
            ]
        ]);
    }

    public function update(Request $request, $id)
    {
        $eleve = Eleve::findOrFail($id);

        $validated = $request->validate([
            'nom' => "sometimes|required|string|max:50|regex:/^[\pL\s\-\']+$/u", // 'sometimes' permet de ne pas exiger le champ s'il n'est pas présent dans la requête
            'prenom' => "sometimes|required|string|max:50|regex:/^[\pL\s\-\']+$/u",
            'date_naissance' => 'sometimes|required|date',
            'sexe' => 'sometimes|required|in:M,F',
            'telephone' => 'sometimes|required|numeric|digits:10',
            'classe_id' => 'sometimes|required|exists:classes,id',
            'adresse' => 'nullable|string|max:255',
            // Ajoutez ici tous les autres champs qui peuvent être mis à jour
        ], [
            'nom.regex' => 'Le nom ne doit pas contenir de chiffres.',
            'prenom.regex' => 'Le prénom ne doit pas contenir de chiffres.',
            'telephone.numeric' => 'Le téléphone doit contenir uniquement des chiffres.',
            'classe_id.exists' => 'La classe sélectionnée est invalide.',
        ]);

        if (isset($validated['date_naissance'])) {
            $validated['date_naissance'] = \Carbon\Carbon::parse($validated['date_naissance'])->format('Y-m-d');
        }

        $eleve->update($validated);
        return response()->json(['success' => true, 'data' => $eleve]);
    }

    public function destroy($id)
    {
        $eleve = Eleve::findOrFail($id);
        $eleve->delete();
        return response()->json(['success' => true, 'message' => 'Élève supprimé']);
    }
}