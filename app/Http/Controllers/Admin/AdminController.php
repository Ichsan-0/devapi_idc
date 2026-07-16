<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminController extends Controller
{
    public function index()
    {
        $daftaraadmin = User::where('role', '=', 'admin')
            ->select('users.username', 'users.name', 'users.email', 'users.id')
            ->get();
        return Inertia::render('Admin/pages/Pengguna/Admin/ListAdmin', [
            'daftaradmin' => $daftaraadmin,
            'base_url' => url('/')
        ]);
    }

    public function add()
    {
        return Inertia::render('Admin/pages/Pengguna/Admin/AddAdmin', ['base_url' => url('/')]);
    }
    public function save(Request $request)
    {
        $data = [
            'name' => $request->name,
            'email' => $request->email,
            'username' => $request->username,
            'password' => $request->password,
            'role' => 'admin',
        ];

        $user = User::create($data);
        if ($user) {
            return redirect('admin/daftaradmin')->with('message', ['success' => 'Berhasil Menambahkan Admin']);
        }
        return redirect('admin/daftaradmin')->with('message', ['error' => 'Terjadi kesalahan']);
    }

    public function delete(Request $request, $email)
    {
        $admin = User::where('users.email', $email)->first();
        $result = $admin->delete();
        if ($result) {
            return redirect('admin/daftaradmin')->with('message', ['success' => 'Berhasil Menghapus Admin']);
        }
        return redirect('admin/daftaradmin')->with('message', ['error' => 'Terjadi kesalahan']);
    }

    public function edit($id)
    {
        return Inertia::render('Admin/pages/Pengguna/Admin/DetailAdmin', [
            'id' => $id,
            'base_url' => url('/')
        ]);
    }

    public function getDetail(Request $request)
    {
        $id = $request->id;
        $admin = User::where('id', $id)->first();
        return response()->json(['data' => $admin]);
    }

    public function updateDetail(Request $request)
    {
        $id = $request->id;
        $admin = User::find($id);
        if ($admin) {
            $admin->name = $request->name;
            $admin->email = $request->email;
            $admin->username = $request->username;
            $admin->save();
            return response()->json(['message' => 'Berhasil Memperbarui Data Admin']);
        }
        return response()->json(['message' => 'Admin tidak ditemukan'], 404);
    }
}
