<?php

namespace Database\Seeders;

use App\Models\KelasPPLModel;
use App\Models\User;
use Illuminate\Database\Seeder;

class KelasPPLSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get supervisor usernames based on IDs 2 and 1674
        $supervisors = User::whereIn('id', [2, 1674])->pluck('username')->toArray();

        if (empty($supervisors)) {
            $this->command->warn('Supervisors with IDs 2 and 1674 not found in users table. Seeding might fail if foreign key is enforced.');
            // Fallback or skip
            return;
        }

        $gelombangs = [1, 2];

        // Fetch existing school IDs from sekolah_master within the range 2-182
        $existingSchoolIds = \App\Models\SekolahMaster::whereBetween('id', [2, 182])->pluck('id');

        if ($existingSchoolIds->isEmpty()) {
            $this->command->warn('No schools found in sekolah_master within ID range 2-182. Skipping.');
            return;
        }

        foreach ($existingSchoolIds as $idSekolah) {
            KelasPPLModel::create([
                'id_sekolah' => $idSekolah,
                'id_gelombang' => $gelombangs[array_rand($gelombangs)],
                'username_supervisor' => $supervisors[array_rand($supervisors)],
            ]);
        }
        
        $this->command->info('KelasPPLSeeder completed successfully seeded ' . $existingSchoolIds->count() . ' rows.');
    }
}
