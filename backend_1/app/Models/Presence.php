<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Presence extends Model
{
    use HasFactory;

    protected $fillable = [
        'eleve_id', 'classe_id', 'matiere_id', 'date', 'statut', 'justifie', 'commentaire'
    ];

    protected $casts = [
        'date' => 'datetime',
        'justifie' => 'boolean',
    ];

    public function eleve()
    {
        return $this->belongsTo(Eleve::class);
    }

    public function classe()
    {
        return $this->belongsTo(Classe::class);
    }

    public function matiere()
    {
        return $this->belongsTo(Matiere::class);
    }

    // Si vous avez besoin d'une relation avec le professeur qui a enregistré la présence
    // public function professeur() { return $this->belongsTo(Professeur::class); }
}