<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\EleveController; 
use App\Http\Controllers\ClasseController;

use App\Http\Controllers\ProfesseurController;
use App\Http\Controllers\MatiereController;
use App\Http\Controllers\NoteController;
use App\Http\Controllers\ParentController;
use App\Http\Controllers\BulletinController;
use App\Http\Controllers\PresenceController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\CourseMaterialController;
use App\Http\Controllers\AbsenceController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

Route::middleware(['setLocale'])->group(function () {
    // --- ROUTES PUBLIQUES ---
    // Accessible même sans être connecté
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);

    // Routes de consultation (GET) sorties du middleware pour éviter l'erreur 401 en dev
    Route::get('/classes', [ClasseController::class, 'index']);
    Route::get('/eleves', [EleveController::class, 'index']);
    Route::get('/professeurs', [ProfesseurController::class, 'index']);
    Route::get('/matieres', [MatiereController::class, 'index']);
    Route::get('/courses', [MatiereController::class, 'index']); // Alias pour faciliter le frontend


    // --- ROUTES PROTÉGÉES (SANCTUM) ---
    Route::middleware(['auth:sanctum'])->group(function () {

        // Récupérer les infos de l'utilisateur connecté
        Route::get('/user', [AuthController::class, 'user']);
        Route::get('/online-users', [AuthController::class, 'onlineUsers']);
        Route::get('/notifications', [AuthController::class, 'notifications']);
        Route::post('/notifications/mark-read', [AuthController::class, 'markNotificationsAsRead']);
        Route::get('/notes', [NoteController::class, 'index']); // Déplacé ici pour la sécurité
        Route::get('/bulletin/{studentId}', [BulletinController::class, 'getBulletin']);
        Route::get('/eleves/{id}/performance', [EleveController::class, 'performance']);
        
        // Absences : Consultation pour tous, mais filtrée par le contrôleur
        Route::get('/absences', [AbsenceController::class, 'index']);
        Route::get('/absences/summary', [AbsenceController::class, 'summary']);

        // Déconnexion (Indispensable pour ton bouton Logout)
        Route::post('/logout', [AuthController::class, 'logout']);

        // --- ROUTES RÉSERVÉES AUX PARENTS ---
        Route::get('/parent/enfants', [ParentController::class, 'index']);
        Route::post('/parent/contact-teacher', [ParentController::class, 'contactTeacher']);

        // --- SYSTÈME DE MESSAGERIE (CHAT) ---
        Route::get('/chat/conversations', [ChatController::class, 'getConversations']);
        Route::get('/chat/messages/{otherUserId}', [ChatController::class, 'getMessagesWithUser']);
        Route::post('/chat/send', [ChatController::class, 'sendMessage']);

        // --- GESTION DES SUPPORTS DE COURS ---
        Route::get('/course-materials', [CourseMaterialController::class, 'index']);
        Route::post('/course-materials', [CourseMaterialController::class, 'store']);
        Route::get('/course-materials/{id}/download', [CourseMaterialController::class, 'download']);
        Route::delete('/course-materials/{id}', [CourseMaterialController::class, 'destroy']);

        // --- ROUTES RÉSERVÉES AUX ADMINISTRATEURS ---
        Route::middleware('role:admin')->group(function () {
            Route::get('/users', [AuthController::class, 'index']);
            Route::post('/users', [AuthController::class, 'register']);
            Route::delete('/users/{id}', [AuthController::class, 'destroyUser']);
            Route::get('/admin/messages', [ParentController::class, 'allMessages']);
        });

        // --- ROUTES PARTAGÉES (ADMIN & PROFESSEURS) ---
        Route::middleware(['role:admin,professeur'])->group(function () {
            // Gestion des notes (CRUD complet partagé, index et show sont gérés séparément ou par défaut)
            Route::get('/notes/{id}', [NoteController::class, 'show']); // Ajouté si nécessaire, sinon la ressource gère le show

            Route::apiResource('/notes', NoteController::class)->except(['index', 'show']);

            // Accès complet partagé pour la gestion structurelle
            Route::apiResource('/professeurs', ProfesseurController::class)->except(['index', 'show']);
            Route::apiResource('/eleves', EleveController::class)->except(['index', 'show']);
            Route::post('/classes', [ClasseController::class, 'store']);
            Route::put('/classes/{id}', [ClasseController::class, 'update']);
            Route::delete('/classes/{id}', [ClasseController::class, 'destroy']);
            Route::post('/matieres', [MatiereController::class, 'store']);
            Route::put('/matieres/{id}', [MatiereController::class, 'update']);
            Route::delete('/matieres/{id}', [MatiereController::class, 'destroy']);
            Route::get('/eleves/{id}', [EleveController::class, 'show']); // Ajouté pour la méthode show de EleveController

            // Appel numérique (Présences)
            Route::post('/absences/{id}/justify', [AbsenceController::class, 'justify']);
            Route::get('/presences', [PresenceController::class, 'index']);
            Route::post('/presences/bulk-store', [PresenceController::class, 'bulkStore']); // Correction: Uniformisation de la route

            // Export XML
            // Export PDF
            Route::get('/export/eleves-pdf', [EleveController::class, 'exportPDF']);
        });

        // --- ROUTES CONSULTATION (POUR TOUS) ---
        Route::get('/view/all-stats', [DashboardController::class, 'stats']); // Exemple

    }); // Fin du groupe auth:sanctum
});

