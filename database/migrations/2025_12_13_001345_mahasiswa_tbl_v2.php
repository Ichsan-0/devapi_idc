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
        if (!Schema::hasColumn('mahasiswa_tbl', 'id_gelombang')) {
            Schema::table('mahasiswa_tbl', function (Blueprint $table) {
                $table->unsignedBigInteger('id_gelombang')->nullable()->after('id_prodi');
                $table->foreign('id_gelombang')->references('id')->on('gelombang')->onDelete('set null');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        //
    }
};
