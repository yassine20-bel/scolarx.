<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Professeur;

class Matiere extends Model
{
    use HasFactory;

    protected $fillable = ['nom_matiere', 'code_matiere', 'coefficient'];

    public function notes()
    {
        return $this->hasMany(Note::class);
    }

    public function professeur(): BelongsTo
    {
        return $this->belongsTo(Professeur::class);
    }
}