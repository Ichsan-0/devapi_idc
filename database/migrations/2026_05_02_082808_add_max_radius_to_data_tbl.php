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
        Schema::table('data_tbl', function (Blueprint $table) {
            $table->integer('max_radius_km')->default(10)->after('link_grup');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('data_tbl', function (Blueprint $table) {
            $table->dropColumn('max_radius_km');
        });
    }
};
