import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function MatchResult({ matchData }) {
    const { auth } = usePage().props;

    // Ambil hasil dari masing-masing player
    const player1Result = matchData.results.find(r => r.user_id === matchData.player1_id);
    const player2Result = matchData.results.find(r => r.user_id === matchData.player2_id);

    // Fungsi untuk menghitung menit & detik berdasarkan WPM dan panjang teks
    const calculateTime = (wpm) => {
        if (!wpm || !matchData?.text?.content) return '-';
        
        // Asumsi standar: 1 kata = 5 karakter
        const totalWords = matchData.text.content.length / 5;
        const timeInMinutes = totalWords / wpm;
        const totalSeconds = Math.round(timeInMinutes * 60);
        
        const m = Math.floor(totalSeconds / 60);
        const s = totalSeconds % 60;
        
        return `${m}m ${s}s`;
    };

    // Fungsi pembantu untuk render kartu statistik
    const renderPlayerCard = (player, result, isWinner) => (
        <div className={`p-6 rounded-xl border-2 ${isWinner ? 'bg-yellow-50 border-yellow-400' : 'bg-gray-50 border-gray-200'} text-center shadow-sm`}>
            {isWinner && <div className="text-3xl mb-2">👑</div>}
            <h3 className="text-xl font-bold text-gray-800 mb-4">{player?.name || 'Menunggu...'}</h3>
            
            <div className="grid grid-cols-3 gap-3">
                <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">WPM</p>
                    <p className="text-2xl font-black text-indigo-600">{result?.wpm || 0}</p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Akurasi</p>
                    <p className="text-2xl font-black text-emerald-600">{result?.accuracy || 0}%</p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Waktu</p>
                    <p className="text-2xl font-black text-amber-500">{calculateTime(result?.wpm)}</p>
                </div>
            </div>
            
            {!result && <p className="mt-4 text-sm text-red-500 italic font-medium">Belum Selesai / Terputus</p>}
        </div>
    );

    // Cek peran user untuk menentukan link kembali
    const backUrl = auth.user.is_admin ? '/admin/dashboard' : '/';
    const backText = auth.user.is_admin ? 'Kembali ke Dashboard Admin' : 'Main Lagi (Beranda)';

    // Ambil tingkat kesulitan dari relasi text
    const difficultyLabel = matchData?.text?.difficulty?.toUpperCase() || 'UNKNOWN';
    const difficultyColor = 
        difficultyLabel === 'EASY' ? 'bg-green-100 text-green-700 border-green-200' :
        difficultyLabel === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
        'bg-red-100 text-red-700 border-red-200';

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Match Result" />
            
            <div className="max-w-4xl mx-auto mt-10 p-8 bg-white shadow-xl rounded-2xl border border-gray-100">
                <div className="text-center mb-10">
                    
                    {/* Badge Tingkat Kesulitan */}
                    <div className={`inline-block mb-4 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border ${difficultyColor}`}>
                        Tingkat Kesulitan: {difficultyLabel}
                    </div>

                    <h1 className="text-4xl font-extrabold text-gray-900 mb-2">Hasil Pertandingan</h1>
                    
                    {/* Logika Tampilan Pemenang */}
                    {matchData.status === 'finished' ? (
                        matchData.winner_id === null ? (
                            <p className="text-xl text-gray-600 font-semibold mt-2">Pertandingan Seri! 🤝</p>
                        ) : (
                            <p className="text-2xl text-yellow-600 font-black mt-2 drop-shadow-sm">
                                Pemenang: {matchData.winner?.name} 🎉
                            </p>
                        )
                    ) : (
                        <p className="text-lg text-blue-500 font-semibold animate-pulse mt-2">Menunggu lawan menyelesaikan ketikan...</p>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                    {/* Kartu Player 1 */}
                    {renderPlayerCard(
                        matchData.player1, 
                        player1Result, 
                        matchData.winner_id === matchData.player1_id
                    )}

                    {/* Kartu Player 2 */}
                    {renderPlayerCard(
                        matchData.player2, 
                        player2Result, 
                        matchData.winner_id === matchData.player2_id
                    )}
                </div>

                {/* Tombol Navigasi */}
                <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-8 pt-6 border-t border-gray-100">
                    <Link 
                        href={backUrl} 
                        className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white font-bold rounded-xl shadow-md hover:bg-indigo-700 transition-all text-center hover:scale-105"
                    >
                        {backText}
                    </Link>
                    
                    <Link 
                        href="/leaderboard" 
                        className="w-full sm:w-auto px-8 py-4 bg-slate-800 text-white font-bold rounded-xl shadow-md hover:bg-slate-900 transition-all text-center hover:scale-105"
                    >
                        🏆 Lihat Leaderboard
                    </Link>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}