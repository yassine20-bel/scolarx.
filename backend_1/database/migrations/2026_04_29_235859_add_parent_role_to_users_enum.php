<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Pour SQLite, on ne peut pas facilement modifier un ENUM. 
        // On va autoriser n'importe quelle chaîne temporairement ou recréer le check
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('eleve')->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['admin', 'professeur', 'eleve'])->default('eleve')->change();
        });
    }
};
