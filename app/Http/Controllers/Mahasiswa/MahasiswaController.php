<?php

namespace App\Http\Controllers\Mahasiswa;

use App\Http\Controllers\Controller;
use App\Models\Mahasiswa;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;

class MahasiswaController extends Controller
{
    /**
     * Set student coordinates for KPM vacancy distance calculation
     */
    public function setCoordinate(Request $request)
    {
        $request->validate([
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
        ]);

        $user = Auth::user();
        $mahasiswa = Mahasiswa::where('nim', $user->username)->first();

        if ($mahasiswa) {
            $mahasiswa->update([
                'latitude' => $request->latitude,
                'longitude' => $request->longitude,
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Koordinat lokasi berhasil diperbarui.'
            ], 200);
        }

        return response()->json([
            'status' => 'error',
            'message' => 'Data mahasiswa tidak ditemukan.'
        ], 404);
    }

    /**
     * Unshorten Google Maps short URLs and extract coordinates
     */
    public function unshortenMapsUrl(Request $request)
    {
        $request->validate([
            'url' => 'required|url'
        ]);

        $url = $request->url;
        
        try {
            $response = Http::timeout(10)->withoutRedirecting()->get($url);
            
            $maxRedirects = 5;
            $currentRedirect = 0;
            
            while (($response->status() >= 300 && $response->status() < 400) && $currentRedirect < $maxRedirects) {
                $url = $response->header('Location');
                if (!$url) break;
                
                if (preg_match('/@(-?\d+\.\d+),(-?\d+\.\d+)/', $url, $matches)) {
                    return response()->json([
                        'status' => 'success',
                        'lat' => $matches[1],
                        'lon' => $matches[2]
                    ]);
                }
                
                $response = Http::timeout(10)->withoutRedirecting()->get($url);
                $currentRedirect++;
            }

            if (preg_match('/@(-?\d+\.\d+),(-?\d+\.\d+)/', $url, $matches)) {
                return response()->json([
                    'status' => 'success',
                    'lat' => $matches[1],
                    'lon' => $matches[2]
                ]);
            }

            return response()->json([
                'status' => 'error',
                'message' => 'Gagal mengekstrak koordinat dari link tersebut.'
            ], 422);

        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }
}
