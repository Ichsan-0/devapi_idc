<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('mahasiswa_tbl', function (Blueprint $table) {
            $table->index(['latitude', 'longitude'], 'mahasiswa_coords_idx');
        });

        Schema::table('master_desa_tbl', function (Blueprint $table) {
            $table->index(['latitude', 'longitude'], 'desa_coords_idx');
        });

        Schema::table('sekolah_master', function (Blueprint $table) {
            $table->index(['latitude', 'longitude'], 'sekolah_coords_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('mahasiswa_tbl', function (Blueprint $table) {
            $table->dropIndex('mahasiswa_coords_idx');
        });

        Schema::table('master_desa_tbl', function (Blueprint $table) {
            $table->dropIndex('desa_coords_idx');
        });

        Schema::table('sekolah_master', function (Blueprint $table) {
            $table->dropIndex('sekolah_coords_idx');
        });
    }
};
