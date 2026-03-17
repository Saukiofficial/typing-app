<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class MatchFinishedEvent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $matchId;
    public $winnerId;

    public function __construct($matchId, $winnerId)
    {
        $this->matchId = $matchId;
        $this->winnerId = $winnerId;
    }

    public function broadcastOn(): array
    {
        return [
            new PresenceChannel('match.' . $this->matchId),
        ];
    }

    public function broadcastAs(): string
    {
        return 'match.finished';
    }
}