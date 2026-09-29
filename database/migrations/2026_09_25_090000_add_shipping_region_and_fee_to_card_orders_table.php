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
            $table->string('shipping_region')->nullable()->default('metro_manila')->after('shipping_address');
            $table->decimal('shipping_fee', 10, 2)->default(0)->after('shipping_region');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('card_orders', function (Blueprint $table) {
            $table->dropColumn(['shipping_region', 'shipping_fee']);
        });
    }
};
