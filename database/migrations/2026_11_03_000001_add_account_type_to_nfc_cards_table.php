<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('nfc_cards', function (Blueprint $table) {
            if (!Schema::hasColumn('nfc_cards', 'account_type')) {
                $table->string('account_type', 32)->default('personal')->after('card_label');
            }
        });

        // Backfill existing cards where the user is business or the design was business
        try {
            DB::table('nfc_cards')
                ->whereExists(function ($query) {
                    $query->select(DB::raw(1))
                        ->from('users')
                        ->whereColumn('users.id', 'nfc_cards.user_id')
                        ->where('users.account_type', 'business');
                })
                ->update(['account_type' => 'business']);

            DB::table('nfc_cards')
                ->join('card_orders', 'card_orders.id', '=', 'nfc_cards.order_id')
                ->join('nfc_designs', 'nfc_designs.id', '=', 'card_orders.nfc_design_id')
                ->where('nfc_designs.account_type', 'business')
                ->update(['nfc_cards.account_type' => 'business']);
        } catch (\Throwable $e) {
            // Fail gracefully if tables/data differ
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('nfc_cards', function (Blueprint $table) {
            if (Schema::hasColumn('nfc_cards', 'account_type')) {
                $table->dropColumn('account_type');
            }
        });
    }
};

