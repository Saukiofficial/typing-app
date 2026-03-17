<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Buat Akun ADMIN
        User::factory()->create([
            'name' => 'Administrator',
            'email' => 'admin@admin.com',
            'password' => bcrypt('password'),
            'is_admin' => true,
        ]);

        // 2. Buat Akun Peserta 1 & 2
        User::factory()->create([
            'name' => 'Peserta Satu',
            'email' => 'peserta1@example.com',
            'password' => bcrypt('password'), 
            'is_admin' => false,
        ]);

        User::factory()->create([
            'name' => 'Peserta Dua',
            'email' => 'peserta2@example.com',
            'password' => bcrypt('password'), // password: password
            'is_admin' => false,
        ]);

        // 3. Panggil Seeder Teks (Soal)
        $this->call([
            TextSeeder::class,
        ]);
        
        // Catatan: Dummy Match dihapus karena sekarang pertandingan
        // akan dikelola dan dibuat kodenya oleh Admin.
    }
}