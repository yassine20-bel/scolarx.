<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;

class ChatController extends Controller
{
    /**
     * Vérifier si l'utilisateur actuel peut chatter avec un autre utilisateur
     */
    private function canChatWith($otherUserId)
    {
        $currentUser = Auth::user();
        $otherUser = User::find($otherUserId);

        if (!$otherUser) {
            return false;
        }

        // Admin peut chatter avec tout le monde
        if ($currentUser->role === 'admin') {
            return true;
        }

        // Un utilisateur ne peut pas se chatter à lui-même
        if ($currentUser->id === $otherUser->id) {
            return false;
        }

        switch ($currentUser->role) {
            case 'eleve':
                // Élève ne peut chatter qu'avec ses professeurs
                return $this->isProfessorOfStudent($otherUser->id, $currentUser->id);

            case 'parent':
                // Parent ne peut chatter qu'avec les professeurs de ses enfants
                return $this->isProfessorOfChild($otherUser->id, $currentUser->id);

            case 'professeur':
                // Professeur peut chatter avec ses élèves et leurs parents
                return $this->isStudentOfProfessor($otherUser->id, $currentUser->id) ||
                       $this->isParentOfStudentOfProfessor($otherUser->id, $currentUser->id);

            default:
                return false;
        }
    }

    /**
     * Vérifier si un utilisateur est professeur d'un élève
     */
    private function isProfessorOfStudent($professorId, $studentId)
    {
        return \DB::table('presences')
            ->join('matieres', 'presences.matiere_id', '=', 'matieres.id')
            ->where('presences.eleve_id', $studentId)
            ->where('matieres.professeur_id', $professorId)
            ->exists();
    }

    /**
     * Vérifier si un utilisateur est professeur d'un enfant d'un parent
     */
    private function isProfessorOfChild($professorId, $parentId)
    {
        return \DB::table('eleves')
            ->join('presences', 'eleves.id', '=', 'presences.eleve_id')
            ->join('matieres', 'presences.matiere_id', '=', 'matieres.id')
            ->where('eleves.parent_id', $parentId)
            ->where('matieres.professeur_id', $professorId)
            ->exists();
    }

    /**
     * Vérifier si un utilisateur est élève d'un professeur
     */
    private function isStudentOfProfessor($studentId, $professorId)
    {
        return \DB::table('presences')
            ->join('matieres', 'presences.matiere_id', '=', 'matieres.id')
            ->where('presences.eleve_id', $studentId)
            ->where('matieres.professeur_id', $professorId)
            ->exists();
    }

    /**
     * Vérifier si un utilisateur est parent d'un élève d'un professeur
     */
    private function isParentOfStudentOfProfessor($parentId, $professorId)
    {
        return \DB::table('eleves')
            ->join('presences', 'eleves.id', '=', 'presences.eleve_id')
            ->join('matieres', 'presences.matiere_id', '=', 'matieres.id')
            ->where('eleves.parent_id', $parentId)
            ->where('matieres.professeur_id', $professorId)
            ->exists();
    }
    public function getConversations()
    {
        $userId = Auth::id();
        $user = Auth::user();

        // Accélération : Une seule requête SQL pour obtenir tous les IDs d'interlocuteurs uniques
        $interlocutorIds = Message::where('sender_id', $userId)
            ->orWhere('receiver_id', $userId)
            ->selectRaw('DISTINCT CASE WHEN sender_id = ? THEN receiver_id ELSE sender_id END as interlocutor_id', [$userId])
            ->pluck('interlocutor_id');

        // Filtrer les interlocuteurs selon les autorisations
        $authorizedInterlocutors = [];
        foreach ($interlocutorIds as $interlocutorId) {
            if ($this->canChatWith($interlocutorId)) {
                $authorizedInterlocutors[] = $interlocutorId;
            }
        }

        $conversations = User::whereIn('id', $authorizedInterlocutors)
            ->select('id', 'name', 'role', 'last_seen')
            ->get();

        // Si l'utilisateur est un professeur, ajouter les parents des élèves absents
        if ($user->role === 'professeur') {
            // Récupérer les IDs des parents des élèves absents
            $absentParentsIds = \DB::table('presences')
                ->join('eleves', 'presences.eleve_id', '=', 'eleves.id')
                ->where('presences.statut', 'absent')
                ->whereNotNull('eleves.parent_id')
                ->where('eleves.parent_id', '!=', $userId) // Éviter de s'ajouter soi-même
                ->distinct()
                ->pluck('eleves.parent_id');

            // Filtrer les parents selon les autorisations
            $authorizedAbsentParents = [];
            foreach ($absentParentsIds as $parentId) {
                if ($this->canChatWith($parentId)) {
                    $authorizedAbsentParents[] = $parentId;
                }
            }

            // Ajouter les parents absents qui ne sont pas déjà dans les conversations
            $additionalParents = User::whereIn('id', $authorizedAbsentParents)
                ->whereNotIn('id', $conversations->pluck('id'))
                ->select('id', 'name', 'role', 'last_seen')
                ->get();

            // Marquer ces parents comme "parents d'élèves absents" pour l'interface
            $additionalParents->each(function ($parent) {
                $parent->is_absent_parent = true;
            });

            $conversations = $conversations->merge($additionalParents);
        }

        return response()->json(['success' => true, 'data' => $conversations]);
    }

    public function getMessagesWithUser($otherUserId)
    {
        $userId = Auth::id();

        // Vérifier les autorisations
        if (!$this->canChatWith($otherUserId)) {
            return response()->json([
                'success' => false,
                'message' => 'Vous n\'êtes pas autorisé à chatter avec cet utilisateur.'
            ], 403);
        }

        $messages = Message::where(function ($query) use ($userId, $otherUserId) {
            $query->where('sender_id', $userId)
                  ->where('receiver_id', $otherUserId);
        })->orWhere(function ($query) use ($userId, $otherUserId) {
            $query->where('sender_id', $otherUserId)
                  ->where('receiver_id', $userId);
        })
        ->with(['sender', 'receiver'])
        ->orderBy('created_at', 'asc')
        ->get();

        // Mark messages as read
        Message::where('sender_id', $otherUserId)
               ->where('receiver_id', $userId)
               ->where('is_read', false)
               ->update(['is_read' => true]);

        return response()->json(['success' => true, 'data' => $messages]);
    }

    public function sendMessage(Request $request)
    {
        $request->validate([
            'receiver_id' => 'required|exists:users,id',
            'content' => 'required|string|max:1000',
        ]);

        // Vérifier les autorisations
        if (!$this->canChatWith($request->receiver_id)) {
            return response()->json([
                'success' => false,
                'message' => 'Vous n\'êtes pas autorisé à envoyer un message à cet utilisateur.'
            ], 403);
        }

        $message = Message::create([
            'sender_id' => Auth::id(),
            'receiver_id' => $request->receiver_id,
            'content' => $request->content,
        ]);

        // Optionally, send a notification to the receiver
        // Notification::send(User::find($request->receiver_id), new NewMessageNotification(Auth::user(), $request->content));

        return response()->json(['success' => true, 'message' => 'Message sent successfully', 'data' => $message]);
    }
}