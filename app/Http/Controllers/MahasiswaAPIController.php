<?php

namespace App\Http\Controllers;

use App\Services\SevimaService;
use Inertia\Inertia;

class MahasiswaAPIController extends Controller
{
    public function index(SevimaService $sevima)
    {
        try {
            $response = $sevima->getMahasiswa();

            if ($response->failed()) {
                \Illuminate\Support\Facades\Log::error('Sevima API Error', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);
                abort(500, 'Gagal mengambil data Sevima');
            }

            return Inertia::render('Admin/pages/Data/MahasiswaApi/MahasiswaApi', [
                'mahasiswa' => $response->json(),
            ]);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('System Error in MahasiswaAPIController', [
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ]);
            abort(500, 'Terjadi kesalahan pada sistem');
        }
    }
}
