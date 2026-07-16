<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class SevimaService
{
    protected $baseUrl;
    protected $appKey;
    protected $secretKey;

    public function __construct()
    {
        $this->baseUrl   = config('services.sevima.base_url');
        $this->appKey    = config('services.sevima.app_key');
        $this->secretKey = config('services.sevima.app_secret');
    }

    protected function request($endpoint)
    {
        return Http::withoutVerifying()->withHeaders([
            'X-App-Key'    => $this->appKey,
            'X-Secret-Key'=> $this->secretKey,
            'Accept'      => 'application/json',
        ])->get($this->baseUrl . $endpoint);
    }

    public function getMahasiswa()
    {
        return $this->request('/mahasiswa');
    }

    public function getMahasiswaByNim($nim)
    {
        return $this->request('/mahasiswa/' . $nim);
    }

    public function getBaseUrl()
    {
        return $this->baseUrl;
    }
}
