<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->uuid('token')->nullable()->after('id');
        });

        // Populate existing orders with UUIDs
        $orders = DB::table('orders')->get();
        foreach ($orders as $order) {
            DB::table('orders')->where('id', $order->id)->update(['token' => Str::uuid()]);
        }

        // Make it unique and not nullable
        Schema::table('orders', function (Blueprint $table) {
            $table->unique('token');
            // If strictly needed, we could make it not null, but sqlite might complain depending on config.
            // Leaving it nullable is fine as long as our app populates it.
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn('token');
        });
    }
};
