<?php

require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use App\Models\Mahasiswa;
use App\Models\TempatKPM;
use App\Models\User;

// Assuming current logged in user is the one testing
// Since I don't know the user, I'll check all mahasiswa who have coordinates
$mahasiswa = Mahasiswa::whereNotNull('latitude')->whereNotNull('longitude')->first();
$kpm = TempatKPM::find(53);

if (!$mahasiswa) {
    echo "No Mahasiswa with coordinates found.\n";
    exit;
}

if (!$kpm) {
    echo "KPM ID 53 not found.\n";
    exit;
}

echo "Mahasiswa (NIM: {$mahasiswa->nim}) Coord: {$mahasiswa->latitude}, {$mahasiswa->longitude}\n";
echo "KPM ID 53 Coord: {$kpm->latitude}, {$kpm->longitude}\n";

$lat1 = $mahasiswa->latitude;
$lon1 = $mahasiswa->longitude;
$lat2 = $kpm->latitude;
$lon2 = $kpm->longitude;

$earthRadius = 6371; // km

$dLat = deg2rad($lat2 - $lat1);
$dLon = deg2rad($lon2 - $lon1);

$a = sin($dLat / 2) * sin($dLat / 2) +
    cos(deg2rad($lat1)) * cos(deg2rad($lat2)) *
    sin($dLon / 2) * sin($dLon / 2);

$c = 2 * atan2(sqrt($a), sqrt(1 - $a));
$dist = $earthRadius * $c;

echo "Calculated Distance: $dist KM\n";
