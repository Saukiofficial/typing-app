<?php

namespace Database\Seeders;

use App\Models\Text;
use Illuminate\Database\Seeder;

class TextSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $texts = [
            [
                'content' => 'Kucing hitam melompat tinggi melewati pagar bata merah di belakang rumah pak Budi.',
                'difficulty' => 'easy',
            ],
            [
                'content' => 'Dalam pengembangan perangkat lunak modern, penggunaan arsitektur berbasis layanan mikro sangat disarankan untuk meningkatkan skalabilitas dan fleksibilitas aplikasi.',
                'difficulty' => 'medium',
            ],
            [
                'content' => 'Filosofi eksistensialisme menekankan kebebasan individu, tanggung jawab mutlak, dan pencarian makna yang subjektif di tengah alam semesta yang absurd dan tidak peduli.',
                'difficulty' => 'hard',
            ],
        ];

        foreach ($texts as $text) {
            Text::create($text);
        }
    }
}