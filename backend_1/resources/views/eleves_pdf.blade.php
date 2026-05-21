<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Liste des Élèves</title>
    <style>
        body { font-family: 'DejaVu Sans', sans-serif; font-size: 12px; color: #333; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ccc; padding: 10px; text-align: left; }
        th { background-color: #f8f9fa; font-weight: bold; color: #000; }
        h1 { text-align: center; color: #2c3e50; }
        .footer { position: fixed; bottom: 0; width: 100%; text-align: right; font-size: 10px; }
    </style>
</head>
<body>
    <h1>Liste des Élèves - OFPPT</h1>
    <p>Date d'extraction : {{ date('d/m/Y H:i') }}</p>

    <table>
        <thead>
            <tr>
                <th>Nom</th>
                <th>Prénom</th>
                <th>Classe</th>
                <th>Téléphone</th>
                <th>Sexe</th>
            </tr>
        </thead>
        <tbody>
            @forelse($eleves as $eleve)
            <tr>
                <td>{{ $eleve->nom }}</td>
                <td>{{ $eleve->prenom }}</td>
                <td>{{ $eleve->classe ? $eleve->classe->nom_classe : 'N/A' }}</td>
                <td>{{ $eleve->telephone }}</td>
                <td>{{ $eleve->sexe }}</td>
            </tr>
            @empty
            <tr>
                <td colspan="5" style="text-align: center;">Aucun élève trouvé.</td>
            </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">
        Page 1
    </div>
</body>
</html>
