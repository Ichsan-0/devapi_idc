<?php

namespace App\Http\Controllers\SupervisorKPM;

use App\Http\Controllers\Controller;
use App\Models\Supervisor;
use App\Models\User;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ProfilController extends Controller
{
    public function index()
    {
        $username = Auth::user()->username;
        $supervisor = Supervisor::where('username', $username)->first();
        $user = User::where('username', $username)->first();

        return Inertia::render('SupervisorKPM/Profil', [
            'supervisor' => $supervisor,
            'user' => $user,
        ]);
    }

    public function indexPPL()
    {
        $username = Auth::user()->username;
        $supervisor = Supervisor::where('username', $username)->first();
        $user = User::where('username', $username)->first();

        return Inertia::render('SupervisorKPM/ProfilPPL', [
            'supervisor' => $supervisor,
            'user' => $user,
        ]);
    }

    public function save(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'no_hp_wa' => 'required|regex:/^08\d{8,12}$/',
        ], [
            'name.required' => 'Nama wajib diisi',
            'no_hp_wa.required' => 'No HP/WA wajib diisi',
            'no_hp_wa.regex' => 'No HP/WA harus dimulai dari 08 dan dengan panjang 10 s.d 14 digit',
        ]);

        DB::beginTransaction();
        try {
            $username = Auth::user()->username;
            
            // Update supervisor_tbl
            $supervisor = Supervisor::where('username', $username)->first();
            if ($supervisor) {
                $supervisor->update([
                    'name' => $request->name,
                    'no_hp_wa' => $request->no_hp_wa,
                ]);
            }

            // Update users table
            $user = User::where('username', $username)->first();
            if ($user) {
                $user->update([
                    'name' => $request->name,
                ]);
            }

            DB::commit();
            return redirect()->back()->with('message', ['success' => 'Profil Berhasil diperbaharui!']);
        } catch (Exception $e) {
            DB::rollBack();
            return redirect()->back()->with('message', ['error' => 'Terjadi kesalahan: ' . $e->getMessage()]);
        }
    }
}
