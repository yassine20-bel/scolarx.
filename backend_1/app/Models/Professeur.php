<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Models\Matiere;

class Professeur extends Model
{
    use HasFactory;

    protected $fillable = ['nom', 'prenom', 'email',];

    public function matieres(): HasMany
    {
        return $this->hasMany(Matiere::class);
    }
}
