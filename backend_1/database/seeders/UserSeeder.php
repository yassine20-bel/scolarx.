<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
 {
        // Création de l'Administrateur
        User::create([
            'username' => 'admin01',
            'name'     => 'Directeur OFPPT',
            'email'    => 'admin@ofppt.ma',
            'password' => Hash::make('password'),
            'role'     => 'admin',
        ]);

        // Création d'un Professeur
        User::create([
            'username' => 'prof_yassine',
            'name'     => 'Yassine Belcaid',
            'email'    => 'prof@ofppt.ma',
            'password' => Hash::make('password'),
            'role'     => 'professeur',
        ]);

        // Création d'un Élève
        User::create([
            'username' => 'eleve_test',
            'name'     => 'Ahmed Amrani',
            'email'    => 'eleve@ofppt.ma',
            'password' => Hash::make('password'),
            'role'     => 'eleve',
        ]);
    }
}