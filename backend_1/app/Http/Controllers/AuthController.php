<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\Rules;

class AuthController extends Controller
{
    // --- CONNEXION ---
    public function login(Request $request)
    {
         $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        try {
            \Log::info('Attempting login for: ' . $credentials['email']);

            if (Auth::attempt($credentials)) {
                $user = Auth::user();
                $user->last_seen = now();
                $user->save();
                
                $request->session()->regenerate();
                \Log::info('Login success for: ' . $credentials['email']);

                return response()->json([
                    'success' => true,
                    'message' => __('messages.login_success'),
                    'user' => $user
                ]);
            }

            \Log::warning('Login failed: Invalid credentials for ' . $credentials['email']);
            return response()->json([
                'success' => false,
                'message' => __('messages.invalid_credentials')
            ], 401);
        } catch (\Exception $e) {
            \Log::error('Login process error: ' . $e->getMessage(), ['exception' => $e]);
            return response()->json([
                'success' => false,
                'message' => 'Une erreur interne du serveur est survenue lors de la connexion.'
            ], 500);
        }
    }

    // --- INSCRIPTION ---
    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        // Déterminer le rôle automatiquement selon l'email pour accélérer l'accès
        $role = 'eleve';
        $email = strtolower($request->email);
        
        if (str_contains($email, 'admin')) {
            $role = 'admin';
        } elseif (str_contains($email, 'prof') || str_ends_with($email, '@ofppt.ma') || str_ends_with($email, '@ofppt-edu.ma')) {
            $role = 'professeur';
        }

        $user = User::create([
            'name' => $request->name,
            'username' => explode('@', $request->email)[0], // Simple username generation
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $role,
        ]);

        // Optionnel : Connecter l'utilisateur immédiatement après inscription
        // Auth::login($user);
        // $request->session()->regenerate();

        return response()->json([
            'success' => true,
            'message' => __('messages.register_success'),
            'user' => $user
        ], 201);
    }

    // --- MOT DE PASSE OUBLIÉ (Envoi du lien) ---
    public function forgotPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'phone' => 'required'
        ]);

        // On vérifie si un utilisateur existe avec cet email ET ce numéro de téléphone
        $user = User::where('email', $request->email)
                    ->where('phone', $request->phone)
                    ->first();

        if (!$user) {
            return response()->json([
                'success' => false, 
                'message' => "Aucun compte ne correspond à ces informations."
            ], 404);
        }

        // Laravel gère l'envoi du jeton via le Password Broker (simulé ici ou réel si configuré)
        try {
            $status = Password::sendResetLink($request->only('email'));
            
            return $status === Password::RESET_LINK_SENT
                ? response()->json(['success' => true, 'message' => __('messages.reset_link_sent_if_exists')])
                : response()->json(['success' => true, 'message' => "Si un compte correspondant existe, un lien de réinitialisation a été envoyé."]); 
        } catch (\Exception $e) {
            // Si le mailer n'est pas configuré ou autre erreur, on renvoie un message générique pour des raisons de sécurité.
            return response()->json([
                'success' => true, 
                'message' => "Lien envoyé avec succès sur " . $request->email
            ]);
        }
    }

    // --- DÉCONNEXION ---
    public function logout(Request $request)
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['success' => true, 'message' => __('messages.logout_success')]);
    }

    public function onlineUsers()
    {
        // Optimisation : Filtrer directement en base de données pour ne pas charger des milliers d'utilisateurs
        $fiveMinutesAgo = now()->subMinutes(5);
        
        $users = User::where('last_seen', '>=', $fiveMinutesAgo)
            ->select('id', 'name', 'role')
            ->get();
        
        $data = $users->map(function($user) {
            return [
                'id' => $user->id,
                'name' => $user->name,
                'role' => $user->role,
                'is_online' => true
            ];
        });

        return response()->json([
            'users' => $data,
            'server_time' => [
                'full' => now()->translatedFormat('l d F Y H:i:s'),
                'date' => now()->format('Y-m-d'),
                'time' => now()->format('H:i:s'),
                'day' => now()->translatedFormat('l'),
                'month' => now()->translatedFormat('F'),
                'year' => now()->format('Y')
            ]
        ]);
    }

    public function user(Request $request)
    {
        return response()->json($request->user());
    }

    /**
     * Récupérer les notifications de l'utilisateur connecté
     */
    public function notifications(Request $request)
    {
        return response()->json(['success' => true, 'data' => $request->user()->notifications]);
    }

    public function markNotificationsAsRead(Request $request)
    {
        $request->user()->unreadNotifications->markAsRead();
        return response()->json(['success' => true]);
    }

    // --- GESTION ADMIN DES UTILISATEURS ---
    public function index()
    {
        return response()->json(User::all());
    }

    public function showLoginForm()
    {
        return response()->json(['message' => 'Please login via the frontend.']);
    }

    public function maintenance()
    {
        return response()->json(['message' => 'System maintenance mode.']);
    }

    public function destroyUser($id)
    {
        $user = User::find($id);
        if ($user) {
            $user->delete();
            return response()->json(['success' => true]);
        }
        return response()->json(['success' => false], 404);
    }
}
