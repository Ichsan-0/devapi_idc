<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Http;
use App\Models\DesaMaster;
use App\Models\Data;
use App\Models\TempatKPM;
use Error;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;

class DesaMasterController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/pages/Data/MasterDesa/MasterDesa');
    }

    public function getDataDesa(Request $request)
    {
        $search = $request->query('search');
        $sortBy = $request->query('sortBy', 'created_at');
        $sortOrder = $request->query('sortOrder', 'desc');
        $perPage = $request->query('perPage', 10);

        try {
            $data = DesaMaster::query();
            if ($search) {
                $data->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%$search%");
                    // ->orWhere('tahun', 'like', "%$search%");
                });
            }

            if (in_array($sortBy, ['name']) && in_array($sortOrder, ['ASC', 'DESC'])) {
                $data->orderBy($sortBy, $sortOrder);
            }

            $data = $data->paginate($request->perPage);
            return response()->json([
                'message' => 'Sucessfully get all data',
                'data' => $data
            ]);
        } catch (Exception $e) {
            return response()->json([
                'message' => 'Terjadi kesalahan saat mengambil data.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function createDesa(Request $request)
    {
        $data = [
            'name' => $request->name,
            'regency' => $request->regency,
            'sub_district' => $request->sub_district,
            'village' => $request->village,
            'description' => $request->description,
            'latitude' => $request->latitude,
            'longitude' => $request->longitude
        ];
        try {
            $desa = DesaMaster::create($data);
            return response()->json([
                'message' => 'Berhasil menambah desa baru',
                'data' => $desa
            ], 201);
        } catch (Exception $e) {
            return response()->json([
                'message' => 'Internal Server error',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function deleteDesa($id)
    {
        try {
            $sekolah = DesaMaster::find($id);
            $sekolah->delete();

            return response()->json([
                'message' => 'Berhasil menghapus desa'
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'message' => 'Internal Server error',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function getDataById($id)
    {
        try {

            $data = DesaMaster::find($id);
            $settings = Data::first();

            if (!$data) throw new Error('Data tidak ditemukan', 404);

            return response()->json([
                'data' => $data,
                'max_radius' => $settings->max_radius_km ?? 10,
                'message' => 'Berhasil mengambil data'
            ]);
        } catch (Exception $e) {
            return response()->json([
                'message' => $e->getMessage(),
                'error' => 'Internal Server Error'
            ], $e->getCode() || 500);
        }
    }

    public function updateDataById(Request $request, $id)
    {
        try {

            $data = DesaMaster::find($id);
            $validator = Validator::make($request->all(), [
                'name' => 'required',
                'regency' => 'required',
                'sub_district' => 'required',
                'village' => 'required',
                'description' => 'required',
                'latitude' => 'nullable|numeric',
                'longitude' => 'nullable|numeric'
            ]);
            if ($validator->fails()) {
                return response()->json([
                    'message' => 'Validation error',
                    'errors' => $validator->errors()
                ], 422);
            }
            if (!$data) return throw new Error('Data tidak ditemukan', 404);

            $data->update($request->only(['name', 'regency', 'sub_district', 'village', 'description', 'latitude', 'longitude']));

            // Sync coordinates to TempatKPM if coordinates are provided
            if ($request->has('latitude') || $request->has('longitude')) {
                TempatKPM::where('id_desa', $id)->update([
                    'latitude' => $request->latitude,
                    'longitude' => $request->longitude
                ]);
            }

            return response()->json([
                'message' => 'Data berhasil diperbarui',
                'data' => $data
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'message' => $e->getMessage(),
                'error' => 'Internal Server Error'
            ], $e->getCode() || 500);
        }
    }

    public function detail($id)
    {
        $settings = Data::first();
        return Inertia::render('Admin/pages/Data/MasterDesa/ViewDesa', [
            'id' => $id,
            'max_radius' => $settings->max_radius_km ?? 10
        ]);
    }

    public function unshortenMapsUrl(Request $request)
    {
        $request->validate([
            'url' => 'required|url'
        ]);

        $url = $request->url;
        
        try {
            // Ikuti redirect secara manual untuk efisiensi
            $response = Http::timeout(10)->withoutRedirecting()->get($url);
            
            $maxRedirects = 5;
            $currentRedirect = 0;
            
            while (($response->status() >= 300 && $response->status() < 400) && $currentRedirect < $maxRedirects) {
                $url = $response->header('Location');
                if (!$url) break;
                
                // Cek jika URL sudah mengandung koordinat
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

            // Jika setelah redirect selesai atau tidak ada redirect tapi URL mengandung koordinat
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
