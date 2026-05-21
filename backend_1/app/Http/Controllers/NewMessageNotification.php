<?php

namespace App\Http\Controllers;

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
                    ->subject(__('notifications.new_message_subject', ['sender_name' => $this->sender->name]))
                    ->line(__('notifications.new_message_line1'))
                    ->line(__('notifications.new_message_content', ['content' => $this->messageContent]))
                    ->action(__('notifications.login_to_reply'), url('/login'))
                    ->line(__('notifications.thank_you'));
    }

    public function toArray($notifiable)
    {
        return [
            'type' => 'new_message',
            'sender_id' => $this->sender->id,
            'sender_name' => $this->sender->name,
            'message' => __('notifications.new_message_content_short', ['sender_name' => $this->sender->name, 'content' => $this->messageContent]),
            'url' => '/messages'
        ];
    }
}
