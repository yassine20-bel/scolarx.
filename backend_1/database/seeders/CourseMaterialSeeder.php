<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\CourseMaterial;

class CourseMaterialSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        CourseMaterial::create([
            'title' => 'Test Document PDF',
            'description' => 'Document de test pour vérifier le téléchargement',
            'type' => 'file',
            'file_path' => 'course_materials/Pvo27TwWRsb5IyK3rkymTzYZG4YUWgxs3TD5jrbu.pdf',
            'professor_id' => 1,
            'classe_id' => 1,
            'matiere_id' => 1
        ]);
    }
}
