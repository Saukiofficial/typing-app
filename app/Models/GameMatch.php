<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class GameMatch extends Model
{
    use HasFactory;

    // Mapping secara eksplisit ke tabel 'matches'
    protected $table = 'matches';

    protected $fillable = [
        'room_code', // Tambahan baru untuk sistem kode room
        'player1_id',
        'player2_id',
        'text_id',
        'winner_id',
        'status',
    ];

    public function player1(): BelongsTo
    {
        return $this->belongsTo(User::class, 'player1_id');
    }

    public function player2(): BelongsTo
    {
        return $this->belongsTo(User::class, 'player2_id');
    }

    public function winner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'winner_id');
    }

    public function text(): BelongsTo
    {
        return $this->belongsTo(Text::class);
    }

    public function results(): HasMany
    {
        return $this->hasMany(TypingResult::class, 'match_id');
    }
}