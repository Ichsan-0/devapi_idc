<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class Supervisor
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->role === 'supervisor') {
            return $next($request);
        }

        if (!$user) {
            return redirect('/login');
        }

        return match ($user->role) {
            'user' => redirect('/'),
            'opt-kecamatan' => redirect('/operator-kecamatan/data/camat-keuchik'),
            'opt-sekolah' => redirect('/operator-sekolah/data/kepsek-pamong'),
            'super_admin' => redirect('/superadmin/data/setting'),
            'supervisor_kpm' => redirect('/supervisor/classroom/home'),
            "admin" => redirect('/admin/dashboard'),
            default => redirect('/login'),
        };
    }
}
