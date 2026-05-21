<?php

namespace Database\Factories;

use App\Models\Classe;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Classe>
 */
class ClasseFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
{
    return [
        'nom_classe' => fake()->randomElement(['C1', 'C2', 'C3']) . ' ' . fake()->word(),
        'niveau' => fake()->randomElement(['1ère année', '2ème année']),
        'annee_scolaire' => '2025-2026',
    ];
}
}