<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use App\Models\User;

class NewMessageNotification extends Notification
{
    use Queueable;

    protected $sender;
    protected $messageContent;

    public function __construct(User $sender, $messageContent)
    {
        $this->sender = $sender;
        $this->messageContent = $messageContent;
    }

    public function via($notifiable)
    {
        // Sauvegarde en base de données et envoi par email
        return ['database', 'mail'];
    }

    public function toMail($notifiable)
    {
        return (new MailMessage)
                    ->subject('Nouveau message de ' . $this->sender->name)
                    ->line('Vous avez reçu un nouveau message sur la plateforme ScolarX.')
                    ->line('Contenu : ' . $this->messageContent)
                    ->action('Se connecter pour répondre', url('/login'))
                    ->line('Merci d\'utiliser notre système de gestion.');
    }

    public function toArray($notifiable)
    {
        return [
            'type' => 'new_message',
            'sender_id' => $this->sender->id,
            'sender_name' => $this->sender->name,
            'message' => $this->messageContent,
            'url' => '/messages'
        ];
    }
}