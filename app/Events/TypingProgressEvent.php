<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class TypingProgressEvent implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $matchId;
    public $userId;
    public $wpm;
    public $progressPercentage;

    /**
     * Create a new event instance.
     */
    public function __construct($matchId, $userId, $wpm, $progressPercentage)
    {
        $this->matchId = $matchId;
        $this->userId = $userId;
        $this->wpm = $wpm;
        $this->progressPercentage = $progressPercentage;
    }

    /**
     *
     * @return array<int, \Illuminate\Broadcasting\Channel>
     */
    public function broadcastOn(): array
    {
        return [
            new PresenceChannel('match.' . $this->matchId),
        ];
    }

   
    public function broadcastAs(): string
    {
        return 'typing.progress';
    }
}