<?php

namespace App\Http\Controllers\Mahasiswa;

use App\Http\Controllers\Controller;
use App\Models\Data;
use App\Models\Gelombang;
use App\Models\Mahasiswa;
use App\Models\Prodi;
use App\Models\User;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules\File as RulesFile;
use Inertia\Inertia;
use ZipStream\File;

class ProfilController extends Controller
{
    public function default(){
        return redirect('/profil');
    }
    public function index()
    {
        $user = Auth::user()->username;
        $prodi = Prodi::all();
        $link_grup = "";
        $user_data = Mahasiswa::where('nim', $user)->first();
        if ($user_data->status === 'accepted') {
            $link_grup = Data::all()->first()->link_grup;
        }
        $mahasiswa = User::where('username', $user)->with('dataMahasiswa')->first();
        return Inertia::render('Mahasiswa/profil', [
            'mahasiswa' => $mahasiswa,
            'list_prodi' => $prodi,
            'link_grup' => $link_grup,
            'base_url' => url('/')
        ]);
    }
    public function save(Request $request)
{
    $data_mahasiswa = Mahasiswa::where('nim', Auth::user()->username)->first();
    $latestGelombang = Gelombang::latest()->first();

    $rules = [
        'province_code' => 'required',
        'regency_code' => 'required',
        'subdistrict_code' => 'required',
        'village_code' => 'required',
        'province_code_now' => 'required',
        'regency_code_now'=>'required',
        'subdistrict_code_now' =>'required',
        'village_code_now' =>'required',
        'ipk' => 'required|numeric',
        'id_prodi' => 'required',
        'nilai_micro_teaching' => 'required',
        "no_hp_wa" => 'required|regex:/^08\d{8,12}$/',
        'cluster_kegiatan' => 'required',
        'semester' => 'required',
        'jk' => 'required',
        'alamat_asal' => 'required',
        'latitude' => 'nullable|numeric',
        'longitude' => 'nullable|numeric',
    ];

    if (!$data_mahasiswa->link_transkrip_nilai) {
        $rules['link_transkrip_nilai'] = 'required|file|mimes:pdf|max:500';
    } else {
        $rules['link_transkrip_nilai'] = 'nullable|file|mimes:pdf|max:500';
    }

    if (!$data_mahasiswa->link_surat_pernyataan) {
        $rules['link_surat_pernyataan'] = 'required|file|mimes:pdf|max:500';
    } else {
        $rules['link_surat_pernyataan'] = 'nullable|file|mimes:pdf|max:500';
    }

    if (!$data_mahasiswa->link_surat_kesiapan) {
        $rules['link_surat_kesiapan'] = 'required|file|mimes:pdf|max:500';
    } else {
        $rules['link_surat_kesiapan'] = 'nullable|file|mimes:pdf|max:500';
    }

    $messages = [
        'province_code.required' => 'Provinsi wajib diisi',
        'regency_code.required' => 'Kabupaten wajib diisi',
        'subdistrict_code.required' => 'Kecamatan wajib diisi',
        'village_code.required' => 'Desa wajib diisi',
        'province_code_now.required' => 'Provinsi wajib diisi',
        'regency_code_now.required' => 'Kabupaten wajib diisi',
        'subdistrict_code_now.required' => 'Kecamatan wajib diisi',
        'village_code_now.required' => 'Desa wajib diisi',
        'ipk.required' => 'IPK terakhir wajib diisi',
        'ipk.numeric' => 'IPK harus berupa angka',
        'id_prodi.required' => 'Prodi wajib diisi',
        'nilai_micro_teaching.required' => 'Nilai micro teaching wajib diisi',
        'no_hp_wa.required' => 'No HP/WA wajib diisi',
        'no_hp_wa.regex' => 'No HP/WA harus dimulai dari 08 dan dengan panjang 10 s.d 14 digit',
        'cluster_kegiatan.required' => 'Cluster kegiatan wajib diisi',
        'semester.required' => 'Semester wajib diisi',
        'jk.required' => 'Jenis Kelamin wajib diisi',
        'alamat_asal.required' => 'Alamat asal wajib diisi',
        'link_transkrip_nilai.required' => 'Transkrip nilai wajib diisi',
        'link_transkrip_nilai.mimes' => 'File transkrip nilai harus format PDF',
        'link_transkrip_nilai.max' => 'File transkrip nilai maksimal 500kb',
        'link_surat_pernyataan.required' => 'Surat pernyataan prodi wajib diisi',
        'link_surat_pernyataan.mimes' => 'File surat pernyataan harus format PDF',
        'link_surat_pernyataan.max' => 'File surat pernyataan maksimal 500kb',
        'link_surat_kesiapan.required' => 'Surat kesiapan mahasiswa wajib diisi',
        'link_surat_kesiapan.mimes' => 'File surat kesiapan harus format PDF',
        'link_surat_kesiapan.max' => 'File surat kesiapan maksimal 500kb',
    ];

    // Log incoming data for debugging
    Log::info('Profil Update Request:', [
        'nim' => Auth::user()->username,
        'latitude' => $request->latitude,
        'longitude' => $request->longitude,
        'village_code' => $request->village_code,
    ]);

    // Validasi
    $validated = $request->validate($rules, $messages);
    
    // Ensure numeric conversion for coordinates
    if (isset($validated['latitude'])) $validated['latitude'] = (float) $validated['latitude'];
    if (isset($validated['longitude'])) $validated['longitude'] = (float) $validated['longitude'];

    DB::beginTransaction();
    try {
        if ($data_mahasiswa->status === 'revisi' || $data_mahasiswa->status === null || $data_mahasiswa->status === 'submitted' || $data_mahasiswa->status === 'accepted') {

            // Handle file uploads only for non-accepted/submitted (or handle them normally if they exist in request)
            // But we should probably only allow files if status is null or revisi to be safe
            if ($data_mahasiswa->status === 'revisi' || $data_mahasiswa->status === null) {
                if ($request->hasFile('link_transkrip_nilai')) {
                    $file = $request->file('link_transkrip_nilai');
                    if ($data_mahasiswa->link_transkrip_nilai && Storage::disk('public')->exists($data_mahasiswa->link_transkrip_nilai)) {
                        Storage::disk('public')->delete($data_mahasiswa->link_transkrip_nilai);
                    }
                    $custom_file_name = 'transkrip_' . Auth::user()->username . '.' . $file->getClientOriginalExtension();
                    $file_path = $file->storeAs('transkrip_nilai', $custom_file_name, 'public');
                    $validated['link_transkrip_nilai'] = $file_path;
                }

                if ($request->hasFile('link_surat_pernyataan')) {
                    $file = $request->file('link_surat_pernyataan');
                    if ($data_mahasiswa->link_surat_pernyataan && Storage::disk('public')->exists($data_mahasiswa->link_surat_pernyataan)) {
                        Storage::disk('public')->delete($data_mahasiswa->link_surat_pernyataan);
                    }
                    $custom_file_name = 'surat_pernyataan_' . Auth::user()->username . '.' . $file->getClientOriginalExtension();
                    $file_path = $file->storeAs('documents/surat_pernyataan', $custom_file_name, 'public');
                    $validated['link_surat_pernyataan'] = $file_path;
                }

                if ($request->hasFile('link_surat_kesiapan')) {
                    $file = $request->file('link_surat_kesiapan');
                    if ($data_mahasiswa->link_surat_kesiapan && Storage::disk('public')->exists($data_mahasiswa->link_surat_kesiapan)) {
                        Storage::disk('public')->delete($data_mahasiswa->link_surat_kesiapan);
                    }
                    $custom_file_name = 'surat_kesiapan_' . Auth::user()->username . '.' . $file->getClientOriginalExtension();
                    $file_path = $file->storeAs('documents/surat_kesiapan', $custom_file_name, 'public');
                    $validated['link_surat_kesiapan'] = $file_path;
                }

                $validated['status'] = 'submitted';
                $validated['id_gelombang'] = $latestGelombang->id;
            } else {
                // If status is accepted or submitted, we ONLY allow updating specific fields
                // This prevents students from changing their IPK or Files after approval
                $allowedFields = [
                    'province_code_now', 'regency_code_now', 'subdistrict_code_now', 'village_code_now',
                    'alamat_asal', 'latitude', 'longitude', 'no_hp_wa'
                ];
                
                // Keep only allowed fields in validated array for update
                $currentData = $data_mahasiswa->toArray();
                foreach($validated as $key => $value) {
                    if (!in_array($key, $allowedFields)) {
                        // Revert to original data for restricted fields
                        $validated[$key] = $currentData[$key] ?? $value;
                    }
                }
            }
            
            $data_mahasiswa->update($validated);

            DB::commit();
            Log::info('Profil Updated Successfully:', ['nim' => Auth::user()->username, 'status' => $data_mahasiswa->status, 'lat' => $validated['latitude'] ?? null]);
            return redirect()->back()->with('message', ['success' => 'Profil Berhasil diperbaharui!']);
            
        } elseif ($data_mahasiswa->status === 'rejected') {
            DB::rollBack();
            return redirect()->back()->with('message', ['error' => 'Biodatamu ditolak, silakan daftar di gelombang selanjutnya.']);
        }
        
    } catch (Exception $e) {
        DB::rollBack();
        return redirect()->back()->with('message', ['error' => 'Terjadi kesalahan: ' . $e->getMessage()]);
    }
}
}
