<?php

namespace App\Http\Controllers;

use App\Models\TempatKPM;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LowonganKPMApiController extends Controller
{
    public function index(Request $request)
    {
        $query = TempatKPM::query();

        if ($request->has('regency') && !empty($request->regency)) {
            $query->where('regency', $request->regency);
        }
        if ($request->has('sub_district') && !empty($request->sub_district)) {
            $query->where('sub_district', $request->sub_district);
        }
        if ($request->has('village') && !empty($request->village)) {
            $query->where('village', $request->village);
        }

        $user = \Illuminate\Support\Facades\Auth::user();
        $mahasiswa = null;
        if ($user && $user->role === 'user') {
            $mahasiswa = \App\Models\Mahasiswa::where('nim', $user->username)->first();
        }

        $lat = $mahasiswa ? $mahasiswa->latitude : null;
        $lng = $mahasiswa ? $mahasiswa->longitude : null;

        $selects = [
            'tempat_kpm_tbl.*',
            DB::raw("(SELECT COUNT(*) FROM lamaran_kpm_tbl AS l_kpm WHERE l_kpm.status = 'accepted' AND l_kpm.id_tempat_kpm = tempat_kpm_tbl.id) AS terisi")
        ];

        if ($lat && $lng) {
            $haversine = "(6371 * acos(cos(radians($lat)) * cos(radians(latitude)) * cos(radians(longitude) - radians($lng)) + sin(radians($lat)) * sin(radians(latitude))))";
            $selects[] = DB::raw("{$haversine} AS distance");
            
            // Sort: non-null distances first (ASC), then null-coordinate locations last
            $query->orderByRaw("CASE WHEN latitude IS NOT NULL AND longitude IS NOT NULL THEN 0 ELSE 1 END ASC")
                  ->orderByRaw("COALESCE({$haversine}, 999999) ASC");
        } else {
            $query->latest();
        }

        $paginatedData = $query->select($selects)->paginate(20);

        return response()->json([
            'data' => $paginatedData->items(),
            'current_page' => $paginatedData->currentPage(),
            'last_page' => $paginatedData->lastPage(),
            'total' => $paginatedData->total(),
            'max_radius' => \App\Models\Data::first()->max_radius_km ?? 10,
            'has_location' => ($lat && $lng) ? true : false,
        ]);
    }
}
