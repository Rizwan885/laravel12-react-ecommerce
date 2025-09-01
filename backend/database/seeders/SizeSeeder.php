<?php

namespace Database\Seeders;

use App\Models\Size;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class SizeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Disable foreign key checks
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');

        // Truncate the table
        Size::truncate();

        // Seed data
        $sizes = ['S', 'M', 'L', 'XL'];

        foreach ($sizes as $size) {
            Size::create([
                'name' => $size,
            ]);
        }

        // Re-enable foreign key checks (after inserts)
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');
    }
}
