<?php

namespace App\Http\Controllers;

use App\Models\GameMatch;
use App\Models\Text;
use App\Models\TypingResult;
use App\Models\User;
use App\Events\TypingProgressEvent;
use App\Events\MatchFinishedEvent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;

class MatchmakingController extends Controller
{
    /**
     * Endpoint untuk bergabung ke pertandingan langsung dari Landing Page (Tanpa Login)
     */
    public function joinAsGuest(Request $request): JsonResponse
    {
        $request->validate([
            'name' => 'required|string|max:255', 
            'room_code' => 'required|string'
        ]);
        
        $roomCode = strtoupper($request->room_code);
        $match = GameMatch::where('room_code', $roomCode)->first();

        if (!$match) return response()->json(['message' => 'Kode room tidak valid.'], 404);
        if ($match->status === 'finished') return response()->json(['message' => 'Pertandingan sudah selesai.'], 400);
        if (!is_null($match->player1_id) && !is_null($match->player2_id)) return response()->json(['message' => 'Room sudah penuh.'], 400);

        // Buat Akun Guest Sementara di Background
        $guestUser = User::create([
            'name' => $request->name,
            'email' => 'guest_' . uniqid() . '@typing.local',
            'password' => bcrypt(Str::random(16)),
            'is_admin' => false,
        ]);
        
        // Auto-Login akun guest tersebut (PENTING untuk WebSocket Reverb)
        Auth::login($guestUser);

        return DB::transaction(function () use ($guestUser, $roomCode) {
            $match = GameMatch::where('room_code', $roomCode)->lockForUpdate()->first();
            
            // Cek ulang untuk menghindari bentrok
            if (!is_null($match->player1_id) && !is_null($match->player2_id)) {
                return response()->json(['message' => 'Room keburu penuh.'], 400);
            }

            // Masuk sebagai Player 1
            if (is_null($match->player1_id)) {
                $match->update(['player1_id' => $guestUser->id]);
                return response()->json([
                    'message' => 'Berhasil masuk. Menunggu lawan...', 
                    'match_id' => $match->id, 
                    'status' => 'waiting'
                ], 200);
            }

            // Masuk sebagai Player 2 dan mulai pertandingan
            if (is_null($match->player2_id)) {
                $match->update(['player2_id' => $guestUser->id, 'status' => 'countdown']);
                return response()->json([
                    'message' => 'Lawan ditemukan! Mulai.', 
                    'match_id' => $match->id, 
                    'status' => 'countdown'
                ], 200);
            }
        });
    }

    /**
     * Bergabung menggunakan Kode Room (Untuk user yang sudah terlanjur login)
     */
    public function findMatch(Request $request): JsonResponse
    {
        $request->validate(['room_code' => 'required|string']);
        
        $user = Auth::user();
        $roomCode = strtoupper($request->room_code);

        return DB::transaction(function () use ($user, $roomCode) {
            $match = GameMatch::where('room_code', $roomCode)->lockForUpdate()->first();
            
            if (!$match) return response()->json(['message' => 'Kode room tidak valid.'], 404);
            if ($match->status === 'finished') return response()->json(['message' => 'Pertandingan selesai.'], 400);
            
            // Jika user mencoba refresh/rejoin ke room yang sama
            if ($match->player1_id === $user->id || $match->player2_id === $user->id) {
                return response()->json([
                    'message' => 'Melanjutkan ke room...', 
                    'match_id' => $match->id, 
                    'status' => $match->status
                ], 200);
            }

            if (is_null($match->player1_id)) {
                $match->update(['player1_id' => $user->id]);
                return response()->json([
                    'message' => 'Menunggu lawan...', 
                    'match_id' => $match->id, 
                    'status' => 'waiting'
                ], 200);
            }

            if (is_null($match->player2_id)) {
                $match->update(['player2_id' => $user->id, 'status' => 'countdown']);
                return response()->json([
                    'message' => 'Pertandingan dimulai.', 
                    'match_id' => $match->id, 
                    'status' => 'countdown'
                ], 200);
            }
            
            return response()->json(['message' => 'Room penuh.'], 400);
        });
    }

    public function cancelMatch(Request $request): JsonResponse
    {
        return response()->json(['message' => 'Dibatalkan.']);
    }

    public function updateProgress(Request $request): JsonResponse
    {
        $request->validate([
            'match_id' => 'required|exists:matches,id',
            'wpm' => 'required|integer',
            'progress_percent' => 'required|numeric|between:0,100',
        ]);
        
        $user = Auth::user();
        
        broadcast(new TypingProgressEvent($request->match_id, $user->id, $request->wpm, $request->progress_percent));
        
        return response()->json(['status' => 'success']);
    }

    /**
     * Menyimpan hasil akhir dan memproses logika "Sudden Death"
     */
    public function saveResult(Request $request): JsonResponse
    {
        $request->validate([
            'match_id' => 'required|exists:matches,id',
            'wpm' => 'required|integer',
            'accuracy' => 'required|numeric',
        ]);

        $user = Auth::user();

        // 1. Simpan hasil statistik orang ini (entah dia pemenang atau yang kalah)
        TypingResult::updateOrCreate(
            ['match_id' => $request->match_id, 'user_id' => $user->id],
            ['wpm' => $request->wpm, 'accuracy' => $request->accuracy, 'finished_at' => now()]
        );

        // 2. Cek apakah status match masih belum selesai
        $match = GameMatch::find($request->match_id);
        
        if ($match->status !== 'finished') {
            // ORANG PERTAMA YANG SUBMIT KE SINI ADALAH PEMENANGNYA!
            $match->update([
                'status' => 'finished',
                'winner_id' => $user->id
            ]);

            // Teriakkan ke room bahwa pertandingan sudah selesai dimenangkan oleh si user ini
            broadcast(new MatchFinishedEvent($match->id, $user->id));
        }

        return response()->json(['status' => 'success']);
    }

    /**
     * Menampilkan halaman hasil pertandingan
     */
    public function showResult($matchId)
    {
        // PENTING: Menambahkan 'text' di dalam array with() agar frontend bisa membaca detail soal (panjang teks dan tingkat kesulitan)
        $match = GameMatch::with(['player1', 'player2', 'winner', 'results', 'text'])->findOrFail($matchId);
        
        if (Auth::id() !== $match->player1_id && Auth::id() !== $match->player2_id) {
            abort(403, 'Unauthorized action.');
        }
        
        return Inertia::render('MatchResult', [
            'matchData' => $match
        ]);
    }

    /**
     * Mengambil data untuk Global Leaderboard
     */
    public function leaderboard()
    {
        // 1. Cari WPM tertinggi untuk setiap user (Subquery)
        $bestResultsSubquery = DB::table('typing_results')
            ->select('user_id', DB::raw('MAX(wpm) as max_wpm'))
            ->groupBy('user_id');

        // 2. Ambil detail TypingResult beserta relasinya untuk top 10 WPM
        $topResults = TypingResult::with(['user', 'match.text'])
            ->joinSub($bestResultsSubquery, 'best', function ($join) {
                $join->on('typing_results.user_id', '=', 'best.user_id')
                     ->on('typing_results.wpm', '=', 'best.max_wpm');
            })
            ->select('typing_results.*')
            ->orderByDesc('typing_results.wpm')
            ->get()
            ->unique('user_id') // Mencegah duplikat jika 1 user punya 2 rekor dengan WPM persis sama
            ->take(10);

        // 3. Format datanya untuk dikirim ke frontend
        $leaderboard = $topResults->map(function ($result) {
            $user = $result->user;
            
            // Hitung total match dan win rate
            $totalMatches = DB::table('matches')
                ->where('player1_id', $user->id)
                ->orWhere('player2_id', $user->id)
                ->count();
                
            $totalWins = DB::table('matches')
                ->where('winner_id', $user->id)
                ->count();

            $winRate = $totalMatches > 0 ? round(($totalWins / $totalMatches) * 100, 1) : 0;

            // Hitung Estimasi Waktu (Menit & Detik) berdasarkan panjang text yang diketik saat rekor itu terjadi
            $textContent = $result->match && $result->match->text ? $result->match->text->content : '';
            $difficulty = $result->match && $result->match->text ? strtoupper($result->match->text->difficulty) : '-';
            
            $timeString = '-';
            if ($textContent && $result->wpm > 0) {
                $totalWords = strlen($textContent) / 5; // Asumsi 1 kata = 5 karakter
                $timeInMinutes = $totalWords / $result->wpm;
                $totalSeconds = (int) round($timeInMinutes * 60);
                
                $m = floor($totalSeconds / 60);
                $s = $totalSeconds % 60;
                $timeString = "{$m}m {$s}s";
            }

            return [
                'id' => $user->id,
                'name' => $user->name,
                'highest_wpm' => $result->wpm,
                'accuracy' => $result->accuracy,
                'difficulty' => $difficulty,
                'time_string' => $timeString,
                'total_matches' => $totalMatches,
                'win_rate' => $winRate,
            ];
        })->values();

        return Inertia::render('Leaderboard', ['leaderboard' => $leaderboard]);
    }
}