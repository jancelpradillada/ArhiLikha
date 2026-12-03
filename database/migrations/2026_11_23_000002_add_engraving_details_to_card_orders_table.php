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
            if (!Schema::hasColumn('card_orders', 'card_company')) {
                $table->string('card_company')->nullable()->after('card_name');
            }
            if (!Schema::hasColumn('card_orders', 'card_position')) {
                $table->string('card_position')->nullable()->after('card_company');
            }
            if (!Schema::hasColumn('card_orders', 'card_contact_number')) {
                $table->string('card_contact_number')->nullable()->after('card_position');
            }
            if (!Schema::hasColumn('card_orders', 'card_email')) {
                $table->string('card_email')->nullable()->after('card_contact_number');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('card_orders', function (Blueprint $table) {
            $columnsToDrop = [];
            foreach (['card_email', 'card_contact_number', 'card_position', 'card_company'] as $col) {
                if (Schema::hasColumn('card_orders', $col)) {
                    $columnsToDrop[] = $col;
                }
            }
            if (!empty($columnsToDrop)) {
                $table->dropColumn($columnsToDrop);
            }
        });
    }
};
