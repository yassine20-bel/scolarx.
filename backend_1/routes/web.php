<?php
use App\Http\Controllers\AuthController;
use Inertia\Inertia;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\EleveController;
use App\Http\Controllers\MatiereController;
use App\Http\Controllers\NoteController;
use App\Http\Controllers\ClasseController;
use App\Http\Controllers\ProfesseurController;
use App\Http\controllers\UserController;

Route::get('/', function () {
    return view('welcome');
});
Route::get('/{any?}', function () {
    return view('app');
})->where('any', '.*');

// --- ACCUEIL ---
Route::get('/', function () {
    return redirect()->route('login');
});

// --- AUTHENTIFICATION ---
// Affiche la page React resources/js/Pages/Auth/Login.jsx
Route::get('/login', [AuthController::class, 'showLoginForm'])->name('login');

// Traite la soumission du formulaire (via Inertia post)
Route::post('/login', [AuthController::class, 'login']);

// Déconnexion
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');


// --- ZONE SÉCURISÉE (Nécessite d'être connecté) ---
Route::middleware(['auth'])->group(function () {
    
    // Page d'accueil après connexion
    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard'); // Charge resources/js/Pages/Dashboard.jsx
    })->name('dashboard');

    // Vous pourrez ajouter vos autres routes ici, par exemple :
    // Route::get('/notes', [NoteController::class, 'index']);
});
