<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Création de l'Administrateur principal
        User::factory()->create([
            'username' => 'admin_ofppt',
            'name' => 'Administrateur Système',
            'email' => 'admin@ofppt.ma',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        // 2. Création d'un Professeur
        User::factory()->create([
            'username' => 'prof_yassine',
            'name' => 'Yassine Belcaid',
            'email' => 'yassine@ofppt.ma',
            'password' => Hash::make('password'),
            'role' => 'professeur',
        ]);

        // 3. Création d'un Élève
        User::factory()->create([
            'username' => 'eleve_test',
            'name' => 'Ahmed Amrani',
            'email' => 'ahmed@ofppt.ma',
            'password' => Hash::make('password'),
            'role' => 'eleve',
        ]);

        // Optionnel : Créer 10 élèves aléatoires en plus
        // User::factory(10)->create(['role' => 'eleve']);
    }
}
