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
        Schema::create('eleves', function (Blueprint $table) {
            $table->id();
            $table->string('nom');
            $table->string('prenom');
            $table->date('date_naissance')->nullable();
            $table->string('sexe', 10)->nullable();
            $table->string('adresse')->nullable();
            $table->string('telephone')->nullable();

            // Relation avec l'utilisateur (si l'élève a un compte utilisateur direct)
            $table->foreignId('user_id')
                  ->nullable()
                  ->constrained('users')->onDelete('set null');
            
            // Relation avec le parent (Utilisateur)
            $table->foreignId('parent_id')
                  ->nullable()
                  ->constrained('users')
                  ->onDelete('set null');
            
            // CETTE LIGNE nécessite que la table 'classes' existe AVANT
            $table->foreignId('classe_id')
                  ->constrained('classes')
                  ->onDelete('cascade');
                  
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('eleves');
    }
};
