<?php

require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use App\Models\Mahasiswa;

$mahasiswa = Mahasiswa::where('nim', '1234567890')->first();
if ($mahasiswa) {
    echo "NIM: {$mahasiswa->nim}\n";
    echo "Status: {$mahasiswa->status}\n";
    echo "Coord: {$mahasiswa->latitude}, {$mahasiswa->longitude}\n";
} else {
    echo "Mahasiswa not found.\n";
}
