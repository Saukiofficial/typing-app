<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('matches', function (Blueprint $table) {
            // Mengubah player1_id agar boleh kosong (karena admin yang buat room duluan)
            $table->unsignedBigInteger('player1_id')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('matches', function (Blueprint $table) {
            $table->unsignedBigInteger('player1_id')->nullable(false)->change();
        });
    }
};