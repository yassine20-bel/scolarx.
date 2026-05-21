<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use App\Models\Eleve;

class AbsenceNotification extends Notification implements ShouldQueue
{
    use Queueable;

    protected $eleve;
    protected $date;

    /**
     * Crée une nouvelle instance de notification.
     * 
     * @param Eleve $eleve L'élève concerné
     * @param string $date La date de l'absence
     */
    public function __construct(Eleve $eleve, $date)
    {
        $this->eleve = $eleve;
        $this->date = $date;
    }

    /**
     * Détermine les canaux de diffusion.
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    /**
     * Représentation par email de la notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
                    ->subject('Avis d\'absence : ' . $this->eleve->prenom . ' ' . $this->eleve->nom)
                    ->greeting('Bonjour ' . $notifiable->name . ',')
                    ->line('Nous vous informons que votre enfant, ' . $this->eleve->prenom . ' ' . $this->eleve->nom . ', a été marqué(e) absent(e) le ' . $this->date . '.')
                    ->line('Merci de bien vouloir justifier cette absence dans les plus brefs délais via le portail ou auprès de la vie scolaire.')
                    ->action('Consulter les absences', url('/absences'))
                    ->line('Cordialement, l\'administration.');
    }

    /**
     * Représentation en base de données pour l'interface utilisateur.
     */
    public function toArray(object $notifiable): array
    {
        return [
            'eleve_id' => $this->eleve->id,
            'eleve_nom' => $this->eleve->prenom . ' ' . $this->eleve->nom,
            'date' => $this->date,
            'message' => 'Absence enregistrée pour ' . $this->eleve->prenom . ' le ' . $this->date
        ];
    }
}
