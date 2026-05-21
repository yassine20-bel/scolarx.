<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use App\Models\User;
use App\Models\Eleve;
use Illuminate\Support\Facades\Hash;

// --- CONFIGURATION ADMIN ---
$email = 'admin@ofppt.ma';
$password = 'password';
$user = User::where('email', $email)->first();

if (!$user) {
    User::create([
        'name' => 'Admin', 'email' => $email, 'username' => 'admin',
        'password' => Hash::make($password), 'role' => 'admin'
    ]);
    echo "ADMIN_CREATED\n";
} else {
    $user->password = Hash::make($password);
    $user->save();
    echo "ADMIN_PASSWORD_FIXED\n";
}

// --- CONFIGURATION PARENT ---
$p_email = 'parent@ofppt.ma';
$parent = User::where('email', $p_email)->first();

if (!$parent) {
    $parent = User::create([
        'name' => 'Parent Test', 'email' => $p_email, 'username' => 'parent01',
        'password' => Hash::make('password'), 'role' => 'parent'
    ]);
    echo "PARENT_CREATED\n";
} else {
    $parent->password = Hash::make('password');
    $parent->save();
    echo "PARENT_PASSWORD_FIXED\n";
}

// --- LINK PARENT TO STUDENT ---
$eleve = Eleve::first();
if ($eleve) {
    $eleve->parent_id = $parent->id;
    $eleve->save();
    echo "PARENT_LINKED_TO_STUDENT: " . $eleve->nom . "\n";
}
