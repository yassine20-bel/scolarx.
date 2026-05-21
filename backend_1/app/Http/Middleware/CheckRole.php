<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CheckRole
{
    public function handle(Request $request, Closure $next, ...$roles)
    {
        // Si l'utilisateur n'est pas connecté ou n'a pas le bon rôle
        // On permet aussi à l'admin d'accéder à tout
        if (!Auth::check() || (!in_array(Auth::user()->role, $roles) && Auth::user()->role !== 'admin')) {
            return response()->json([
                'success' => false, 
                'message' => 'Accès refusé : permissions insuffisantes.'
            ], 403);
        }

        return $next($request);
    }
}
