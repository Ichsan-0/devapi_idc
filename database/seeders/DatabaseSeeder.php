<?php

namespace Database\Seeders;

use App\Models\Data;
// use App\Models\Sertifikat;
use App\Models\User;
// use App\Models\Mahasiswa;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{

    public function run(): void
    {

        $users = [
            // [
            //     'name' => 'Testing Admin', 
            //     'email' => 'faridi@gmail.com', 
            //     'username' => 'faridi@gmail.com', 
            //     'role' => 'admin',
            //     'password' => Hash::make('password'),
            // ],
            // [
            //     'name' => 'mahasiswa', 
            //     'email' => 'mahasiswa@gmail.com', 
            //     'username' => 'mahasiswa@gmail.com', 
            //     'role' => 'user',
            //     'password' => Hash::make('password'),
            // ],
            [
                'name' => 'Faridi',
                'email' => 'faridisupervisor@gmail.com',
                'username' => 'faridisupervisor',
                'role' => 'supervisor',
                'password' => Hash::make('password'),
            ],
        ];

        foreach ($users as $user) {
            User::factory()->create($user);
        }

        // Perbaikan khusus untuk User ID 1675 agar data mahasiswa tidak null
        // $user1675 = User::find(1675);
        // if ($user1675 && $user1675->role === 'user') {
        //     Mahasiswa::updateOrCreate(
        //         ['nim' => $user1675->username],
        //         [
        //             'status' => 'submitted', // Memberikan status default
        //             'id_prodi' => 1,          // Sesuaikan ID prodi jika perlu
        //         ]
        //     );
        // }

        // Sertifikat::create([
        //     'kode' => 'B-',
        //     'kode_universitas' => '/Un.08',
        //     'kode_idc' => '/IDC',
        //     'kode_jenis_surat' => '/Kp.07.6',
        //     'bulan_tahun' => '/12/2024'
        // ]);

        Data::create();
        // $this->call(KelasPPLSeeder::class);
    }
}
