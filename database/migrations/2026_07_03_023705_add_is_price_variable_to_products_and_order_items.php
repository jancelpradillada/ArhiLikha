<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->boolean('is_price_variable')->default(false)->after('price');
        });

        Schema::table('order_items', function (Blueprint $table) {
            $table->boolean('is_price_variable')->default(false)->after('product_price');
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn('is_price_variable');
        });

        Schema::table('order_items', function (Blueprint $table) {
            $table->dropColumn('is_price_variable');
        });
    }
};
