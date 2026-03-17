import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Leaderboard({ auth, leaderboard }) {
    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Global Leaderboard" />
            
            <div className="max-w-6xl mx-auto mt-10 p-6">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900">🏆 Global Leaderboard</h1>
                        <p className="text-gray-500 mt-1">Peringkat 10 besar pengetik tercepat di arena.</p>
                    </div>
                    <Link 
                        href="/" 
                        className="px-6 py-3 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition shadow-md active:scale-95"
                    >
                        Kembali ke Beranda
                    </Link>
                </div>

                <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th scope="col" className="px-6 py-4 text-xs font-black text-gray-500 uppercase tracking-wider text-center">Rank</th>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Pemain</th>
                                    <th scope="col" className="px-6 py-4 text-center text-xs font-black text-indigo-600 uppercase tracking-wider">Kesulitan Teks</th>
                                    <th scope="col" className="px-6 py-4 text-center text-xs font-black text-indigo-600 uppercase tracking-wider">Rekor Terbaik</th>
                                    <th scope="col" className="px-6 py-4 text-center text-xs font-black text-emerald-600 uppercase tracking-wider">Akurasi</th>
                                    <th scope="col" className="px-6 py-4 text-center text-xs font-black text-amber-500 uppercase tracking-wider">Waktu Selesai</th>
                                    <th scope="col" className="px-6 py-4 text-center text-xs font-black text-gray-500 uppercase tracking-wider">Win Rate</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-100">
                                {leaderboard.length > 0 ? (
                                    leaderboard.map((user, index) => (
                                        <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                                            {/* Rank dengan Emoji untuk Top 3 */}
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                {index === 0 && <span className="text-3xl drop-shadow-sm" title="Rank 1">🥇</span>}
                                                {index === 1 && <span className="text-3xl drop-shadow-sm" title="Rank 2">🥈</span>}
                                                {index === 2 && <span className="text-3xl drop-shadow-sm" title="Rank 3">🥉</span>}
                                                {index > 2 && <span className="text-gray-600 font-bold text-lg">#{index + 1}</span>}
                                            </td>
                                            
                                            {/* Nama Pemain & Info Tambahan */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-bold text-gray-900">{user.name}</div>
                                                <div className="text-xs text-gray-400 font-medium">{user.total_matches} Total Match</div>
                                            </td>

                                            {/* Badge Tingkat Kesulitan */}
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className={`px-3 py-1 text-[10px] font-black tracking-widest rounded-full border ${
                                                    user.difficulty === 'EASY' ? 'bg-green-100 text-green-700 border-green-200' :
                                                    user.difficulty === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' : 
                                                    user.difficulty === 'HARD' ? 'bg-red-100 text-red-700 border-red-200' : 'bg-gray-100 text-gray-700 border-gray-200'
                                                }`}>
                                                    {user.difficulty}
                                                </span>
                                            </td>
                                            
                                            {/* Rekor WPM */}
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className="px-4 py-1.5 inline-flex text-sm leading-5 font-black rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100">
                                                    {user.highest_wpm} WPM
                                                </span>
                                            </td>

                                            {/* Akurasi */}
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className="text-sm font-bold text-emerald-600">
                                                    {user.accuracy}%
                                                </span>
                                            </td>

                                            {/* Waktu Selesai (Menit & Detik) */}
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className="text-sm font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-lg border border-amber-100 flex items-center justify-center gap-1 mx-auto w-fit">
                                                    ⏳ {user.time_string}
                                                </span>
                                            </td>

                                            {/* Persentase Kemenangan */}
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <div className="flex flex-col items-center">
                                                    <span className={`text-sm font-bold ${user.win_rate >= 50 ? 'text-emerald-500' : 'text-slate-500'}`}>
                                                        {user.win_rate}% 
                                                    </span>
                                                    <div className="w-12 bg-gray-100 h-1 rounded-full mt-1 overflow-hidden">
                                                        <div 
                                                            className={`h-full ${user.win_rate >= 50 ? 'bg-emerald-400' : 'bg-slate-300'}`} 
                                                            style={{ width: `${user.win_rate}%` }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-12 text-center text-gray-500 font-medium italic">
                                            Belum ada data rekor yang tercatat. Jadilah yang pertama!
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="mt-6 text-center text-gray-400 text-xs">
                    * Waktu selesai dihitung berdasarkan panjang teks yang diketik pada rekor WPM tersebut.
                </div>
            </div>
        </AuthenticatedLayout>
    );
}