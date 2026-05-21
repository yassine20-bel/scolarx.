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
        Schema::table('users', function (Blueprint $table) {
            // 1. Identifiant unique pour la connexion (ex: matricule ou login)
            $table->string('username')->unique()->after('id');

            // 2. Rôle pour la gestion des accès (Admin, Prof, Eleve)
            // On met 'eleve' par défaut par sécurité
            $table->enum('role', ['admin', 'professeur', 'eleve', 'parent'])
                  ->default('eleve')
                  ->after('password');
        });
    }

    /**
     * Annuler la migration.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // On supprime les deux colonnes en cas de rollback
            $table->dropColumn(['username', 'role']);
        });
    }
};
