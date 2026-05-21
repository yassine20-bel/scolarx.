<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Exécuter la migration.
     */
    public function up(): void
    {
        // On vérifie si la table existe déjà pour éviter l'erreur SQLSTATE[42S01]
        Schema::dropIfExists('notes');

        Schema::create('notes', function (Blueprint $table) {
            $table->id();
            
            // Relation avec l'élève : onDelete('cascade') supprime les notes si l'élève est supprimé
            $table->foreignId('eleve_id')
                  ->constrained('eleves')
                  ->onDelete('cascade');
            
            // Relation avec la matière : Lie la note à une matière spécifique
            $table->foreignId('matiere_id')
                  ->constrained('matieres')
                  ->onDelete('cascade');
            
            // La note elle-même (max 20.00, 2 chiffres après la virgule)
            $table->decimal('note', 5, 2); 
            
            // Appréciation ou commentaire du professeur (ex: "Très bon travail")
            $table->string('appreciation')->nullable(); 
            
            $table->timestamps();
        });
    }

    /**
     * Annuler la migration.
     */
    public function down(): void
    {
        Schema::dropIfExists('notes');
    }
};