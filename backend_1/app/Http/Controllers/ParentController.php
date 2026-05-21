<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Eleve;
use App\Models\Message; // Importez le modèle Message
use App\Models\User;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\NewMessageNotification;

class ParentController extends Controller
{
    /**
     * Liste les enfants du parent connecté avec leurs notes et performances
     */
    public function index()
    {
        $user = Auth::user();
        
        if ($user->role !== 'parent') {
            return response()->json(['success' => false, 'message' => 'Accès non autorisé'], 403);
        }

        // Use aggregates for performance (avoids N+1 and heavy PHP processing)
        $enfants = $user->enfants()
            ->with(['classe'])
            ->withAvg('notes as moyenne_generale', 'note')
            ->withCount(['presences as total_absences' => function($query) {
                $query->where('statut', 'absent');
            }])
            ->get();

        $enfants = $enfants->map(function($enfant) {
            $enfant->moyenne_generale = round($enfant->moyenne_generale, 2);
            $enfant->alerte_performance = ($enfant->moyenne_generale < 10);
            return $enfant;
        });

        return response()->json([
            'success' => true,
            'data' => $enfants
        ]);
    }

    /**
     * Simulation d'envoi de message à un enseignant
     */
    public function contactTeacher(Request $request)
    {
        $request->validate([
            'teacher_id' => 'required',
            'message' => 'required|string|min:10',
            'child_id' => 'required'
        ]);

        $message = Message::create([ // Utilisez le modèle Eloquent pour l'insertion
            'sender_id' => Auth::id(),
            'receiver_id' => $request->teacher_id,
            'content' => $request->message,
            // created_at et updated_at seront gérés automatiquement par Eloquent
        ]);

        // Envoi de la notification au professeur
        $teacher = User::find($request->teacher_id);
        if ($teacher) {
            Notification::send($teacher, new NewMessageNotification(Auth::user(), $request->message));
        }

        return response()->json([
            'success' => true,
            'message' => 'Votre message a été envoyé à l\'enseignant.'
        ]);
    }

    public function allMessages()
    {
        $messages = DB::table('messages')
            ->join('users as senders', 'messages.sender_id', '=', 'senders.id')
            ->join('users as receivers', 'messages.receiver_id', '=', 'receivers.id')
            ->select('messages.*', 'senders.name as sender_name', 'receivers.name as teacher_name')
            ->orderBy('created_at', 'desc')
            ->limit(50)
            ->get();

        return response()->json(['success' => true, 'data' => $messages]);
    }
}
