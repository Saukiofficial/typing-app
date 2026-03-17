<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TypingResult extends Model
{
    use HasFactory;

    protected $fillable = [
        'match_id',
        'user_id',
        'wpm',
        'accuracy',
        'finished_at',
    ];

    protected $casts = [
        'finished_at' => 'datetime',
        'accuracy' => 'float',
    ];

    public function match(): BelongsTo
    {
        return $this->belongsTo(GameMatch::class, 'match_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}