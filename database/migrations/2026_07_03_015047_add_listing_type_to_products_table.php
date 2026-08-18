<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->enum('listing_type', ['product', 'service'])->default('product')->after('external_payment_link');
            $table->string('service_delivery')->nullable()->after('listing_type');
            // e.g. "1-hour Zoom session", "Delivered in 3 business days"
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn(['listing_type', 'service_delivery']);
        });
    }
};
