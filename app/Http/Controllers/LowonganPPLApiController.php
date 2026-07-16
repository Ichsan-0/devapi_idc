<?php

namespace App\Http\Controllers;

use App\Models\Mahasiswa;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LowonganPPLApiController extends Controller
{

    public function getVacancies(Request $request)
    {
        $user = \Illuminate\Support\Facades\Auth::user();
        $mahasiswa = null;
        if ($user && $user->role === 'user') {
            $mahasiswa = \App\Models\Mahasiswa::where('nim', $user->username)->first();
        }

        $lat = $mahasiswa ? $mahasiswa->latitude : null;
        $lng = $mahasiswa ? $mahasiswa->longitude : null;

        $selects = [
            "lppl.id as id_ppl",
            "lppl.id_prodi",
            'lppl.quota',
            "st.name as nama_sekolah",
            "st.regency",
            "st.sub_district",
            "st.village",
            "lppl.name as nama_lowongan",
            "pt.name as nama_prodi",
            DB::raw("(SELECT COUNT(*) FROM lamaran_ppl_tbl AS lpt WHERE lpt.status = 'accepted' AND lpt.id_lowongan_ppl = lppl.id) AS terisi")
        ];

        $data = DB::table('lowongan_ppl_tbl as lppl')
            ->join('sekolah_tbl as st', 'lppl.id_sekolah', '=', 'st.id')
            ->leftJoin('sekolah_master as sm', 'st.id_sekolah', '=', 'sm.id')
            ->join('prodi_tbl as pt', 'lppl.id_prodi', '=', 'pt.id');

        if ($lat && $lng) {
            $haversine = "(6371 * acos(cos(radians($lat)) * cos(radians(sm.latitude)) * cos(radians(sm.longitude) - radians($lng)) + sin(radians($lat)) * sin(radians(sm.latitude))))";
            $selects[] = DB::raw("{$haversine} AS distance");
            $data->orderByRaw("COALESCE({$haversine}, 999999) ASC");
        } else {
            $data->orderBy('lppl.id', 'desc');
        }

        $data->select($selects);

        if ($request->has('search') && !empty($request->search)) {
            $data->where(function ($q) use ($request) {
                $q->where('lppl.name', 'like', '%' . $request->search . '%')
                    ->orWhere('st.name', 'like', '%' . $request->search . '%');
            });
        }

        if ($request->has('nim') && !empty($request->nim)) {
            $data_mahasiswa = Mahasiswa::where('nim', $request->nim)->first();
            if ($data_mahasiswa) {
                $data->where('lppl.id_prodi', $data_mahasiswa->id_prodi);
            }
        }
        
        $paginatedData = $data->paginate(10);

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
