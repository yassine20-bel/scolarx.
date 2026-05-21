<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('professeurs', function (Blueprint $table) {
            $table->id(); // Identifiant unique (clé primaire)
            
            // Champs basés sur ton modèle :
            $table->string('nom');
            $table->string('prenom');
            $table->string('email')->unique(); // L'email est généralement unique pour un prof
            $table->string('specialite')->nullable(); // Ajouté car utilisé dans ProfesseurController
            $table->foreignId('user_id') // Lien vers le compte utilisateur
                  ->nullable()
                  ->constrained('users')->onDelete('set null');
            
            $table->timestamps(); // Crée les colonnes created_at et updated_at
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('professeurs');
    }
};
