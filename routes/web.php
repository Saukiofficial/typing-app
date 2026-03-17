<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\MatchmakingController;
use App\Http\Controllers\AdminController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Models\GameMatch;

// --- Route Publik (Tidak Perlu Login) ---

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
        'title' => 'Typing Competition 1v1'
    ]);
});

// Route untuk Guest Join dari Landing Page
Route::post('/matchmaking/guest-join', [MatchmakingController::class, 'joinAsGuest'])->name('matchmaking.guest');

// --- Route Dashboard Peserta (Harus Login) ---
Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

// --- Route yang Membutuhkan Autentikasi (Auth Middleware) ---
Route::middleware('auth')->group(function () {
    // Route Profile Bawaan Breeze
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // --- Route Khusus Admin ---
    Route::get('/admin/dashboard', [AdminController::class, 'index'])->name('admin.dashboard');
    Route::post('/admin/generate-room', [AdminController::class, 'generateRoom'])->name('admin.generate');
    // Route BARU untuk menyimpan soal dari form Admin
    Route::post('/admin/texts', [AdminController::class, 'storeText'])->name('admin.texts.store');

    // --- Routes Matchmaking & Realtime (Untuk user yang login) ---
    Route::post('/matchmaking/find', [MatchmakingController::class, 'findMatch'])->name('matchmaking.find');
    Route::post('/matchmaking/cancel', [MatchmakingController::class, 'cancelMatch'])->name('matchmaking.cancel');
    Route::post('/match/progress', [MatchmakingController::class, 'updateProgress'])->name('match.progress');
    Route::post('/match/result', [MatchmakingController::class, 'saveResult'])->name('match.result');

    // --- Route UI Pertandingan & Result ---
    Route::get('/room/{matchId}', function ($matchId) {
        $match = GameMatch::with('text')->findOrFail($matchId);
        return Inertia::render('MatchRoom', [
            'matchId' => $match->id,
            'targetText' => $match->text->content
        ]);
    })->name('match.room');

    Route::get('/match/{matchId}/result', [MatchmakingController::class, 'showResult'])->name('match.result.page');
    
    // --- Route Global Leaderboard ---
    Route::get('/leaderboard', [MatchmakingController::class, 'leaderboard'])->name('leaderboard');
});

require __DIR__.'/auth.php';