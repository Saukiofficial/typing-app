<?php

namespace App\Http\Controllers;

use App\Models\GameMatch;
use App\Models\Text;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class AdminController extends Controller
{
    public function index()
    {
        if (!auth()->user()->is_admin) {
            abort(403, 'Akses ditolak. Anda bukan Admin.');
        }

        $matches = GameMatch::with(['text', 'player1', 'player2', 'winner'])
            ->latest()
            ->get();
            
        // Ambil data soal yang diurutkan dari yang terbaru
        $texts = Text::latest()->get();

        return Inertia::render('Admin/Dashboard', [
            'matches' => $matches,
            'texts' => $texts
        ]);
    }

    public function generateRoom(Request $request)
    {
        if (!auth()->user()->is_admin) {
            abort(403);
        }

        $request->validate([
            'text_id' => 'required|exists:texts,id'
        ]);

        $roomCode = strtoupper(Str::random(6));

        GameMatch::create([
            'room_code' => $roomCode,
            'text_id' => $request->text_id,
            'status' => 'waiting',
            'player1_id' => null,
            'player2_id' => null,
        ]);

        return redirect()->back();
    }

    // Fungsi Baru: Menyimpan soal teks dari Admin
    public function storeText(Request $request)
    {
        if (!auth()->user()->is_admin) {
            abort(403);
        }

        $request->validate([
            'content' => 'required|string|min:20', // Minimal 20 karakter
            'difficulty' => 'required|in:easy,medium,hard'
        ]);

        Text::create([
            'content' => $request->content,
            'difficulty' => $request->difficulty,
        ]);

        return redirect()->back()->with('message', 'Soal teks berhasil ditambahkan!');
    }
}