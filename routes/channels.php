<?php

use Illuminate\Support\Facades\Broadcast;
use App\Models\GameMatch;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

// Otorisasi untuk room pertandingan (Presence Channel)
Broadcast::channel('match.{matchId}', function ($user, $matchId) {
    $match = GameMatch::find($matchId);
    
    if ($match && ($user->id === $match->player1_id || $user->id === $match->player2_id)) {
        // Return data user yang akan terlihat oleh pemain lain di channel ini
        return [
            'id' => $user->id,
            'name' => $user->name,
        ];
    }
    
    return false;
});