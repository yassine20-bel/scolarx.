<?php

namespace App\Http\Controllers;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Http\Request;


class UserController extends Controller
{
    public function createUser()
    {
        // Crée l'utilisateur "aaaa" avec mot de passe "0000"
        $user = User::create([
            'username' => 'aaaa',
            'email' => 'aaaa@example.com',
            'password' => Hash::make('0000'), // le mot de passe doit être haché
        ]);

        return "Utilisateur créé : " . $user->username;
    }
}