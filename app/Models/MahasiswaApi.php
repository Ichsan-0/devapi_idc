<?php

namespace App\Models;

use App\Services\SevimaService;
use Illuminate\Support\Facades\Log;

class MahasiswaApi
{
    protected $sevima;

    public function __construct()
    {
        $this->sevima = app(SevimaService::class);
    }

    /**
     * Fetch a single student by NIM.
     *
     * @param string $nim
     * @return array|null
     */
    public function find(string $nim): ?array
    {
        try {
            $response = $this->sevima->getMahasiswaByNim($nim);

            if ($response->failed()) {
                Log::error('[MahasiswaApi] API failed', [
                    'nim' => $nim,
                    'status' => $response->status(),
                ]);
                return null;
            }

            $json = $response->json();
            $attributes = $json['data']['attributes'] ?? $json['attributes'] ?? null;

            if (!$attributes) {
                Log::warning('[MahasiswaApi] Data not found or invalid structure', [
                    'nim' => $nim,
                    'json' => $json,
                ]);
                return null;
            }

            return $attributes;
        } catch (\Exception $e) {
            Log::error('[MahasiswaApi] Exception', [
                'nim' => $nim,
                'message' => $e->getMessage(),
            ]);
            return null;
        }
    }

    /**
     * Fetch all students (if supported by API).
     *
     * @return array
     */
    public function all(): array
    {
        try {
            $response = $this->sevima->getMahasiswa();
            if ($response->successful()) {
                return $response->json();
            }
        } catch (\Exception $e) {
            Log::error('[MahasiswaApi] Failed to fetch all students', ['message' => $e->getMessage()]);
        }
        return [];
    }

    /**
     * static helper to find student.
     */
    public static function staticFind(string $nim): ?array
    {
        return (new self())->find($nim);
    }
}
