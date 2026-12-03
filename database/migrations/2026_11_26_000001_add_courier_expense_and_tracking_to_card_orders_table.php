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
            if (!Schema::hasColumn('card_orders', 'actual_shipping_cost')) {
                $table->decimal('actual_shipping_cost', 10, 2)->nullable()->after('courier_name');
            }
            if (!Schema::hasColumn('card_orders', 'courier_receipt_no')) {
                $table->string('courier_receipt_no')->nullable()->after('actual_shipping_cost');
            }
            if (!Schema::hasColumn('card_orders', 'courier_receipt_path')) {
                $table->string('courier_receipt_path')->nullable()->after('courier_receipt_no');
            }
            if (!Schema::hasColumn('card_orders', 'acknowledged_at')) {
                $table->timestamp('acknowledged_at')->nullable()->after('delivered_at');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('card_orders', function (Blueprint $table) {
            $cols = ['acknowledged_at', 'courier_receipt_path', 'courier_receipt_no', 'actual_shipping_cost'];
            foreach ($cols as $col) {
                if (Schema::hasColumn('card_orders', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
