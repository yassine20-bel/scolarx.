<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CourseMaterial extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'type', // Ajouté pour le type de matériel (fichier ou lien)
        'url', // Ajouté pour les liens de cours en ligne
        'file_path',
        'professor_id',
        'classe_id',
        'matiere_id',
    ];

    /**
     * Get the professor that owns the CourseMaterial.
     */
    public function professor()
    {
        return $this->belongsTo(User::class, 'professor_id');
    }

    /**
     * Get the classe that the CourseMaterial belongs to.
     */
    public function classe()
    {
        return $this->belongsTo(Classe::class);
    }

    /**
     * Get the matiere that the CourseMaterial belongs to.
     */
    public function matiere()
    {
        return $this->belongsTo(Matiere::class);
    }
}