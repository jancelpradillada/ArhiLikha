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
        Schema::table('card_orders', function (Blueprint $table) {
            if (!Schema::hasColumn('card_orders', 'custom_logo_path')) {
                $table->string('custom_logo_path')->nullable()->after('physical_card_photo_path');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('card_orders', function (Blueprint $table) {
            if (Schema::hasColumn('card_orders', 'custom_logo_path')) {
                $table->dropColumn('custom_logo_path');
            }
        });
    }
};
