<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Classe extends Model {
    use HasFactory;
    // Indispensable pour Classe::create()
    protected $fillable = ['nom_classe', 'niveau', 'annee_scolaire'];

    public function eleves() {
        return $this->hasMany(Eleve::class);
    }
}