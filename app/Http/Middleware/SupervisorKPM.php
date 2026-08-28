<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SupervisorKPM
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user) {
            return redirect('/login');
        }

        if ($user->role !== 'supervisor_kpm') {
            if ($user->role === 'user') {
                return redirect('/');
            } else if ($user->role === 'opt-kecamatan') {
                return redirect('/operator-kecamatan/data/camat-keuchik');
            } else if ($user->role === 'opt-sekolah') {
                return redirect('/operator-sekolah/data/kepsek-pamong');
            } else if ($user->role === 'admin') {
                return redirect('/admin/dashboard');
            } else if ($user->role === 'super_admin') {
                return redirect('/superadmin/data/setting');
            } else {
                return redirect('supervisor/dashboard');
            }
        }
        return $next($request);
    }
}
