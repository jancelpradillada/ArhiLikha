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
            if (!Schema::hasColumn('card_orders', 'is_customized')) {
                $table->boolean('is_customized')->default(false)->after('card_name');
            }
            if (!Schema::hasColumn('card_orders', 'customization_fee')) {
                $table->decimal('customization_fee', 10, 2)->default(0.00)->after('is_customized');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('card_orders', function (Blueprint $table) {
            if (Schema::hasColumn('card_orders', 'customization_fee')) {
                $table->dropColumn('customization_fee');
            }
            if (Schema::hasColumn('card_orders', 'is_customized')) {
                $table->dropColumn('is_customized');
            }
        });
    }
};
