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
            $table->foreignId('nfc_design_id')->nullable()->constrained()->nullOnDelete();
            $table->string('payment_method')->nullable();
            $table->enum('payment_status', ['pending', 'paid', 'failed'])->default('pending');
            $table->string('payment_proof_path')->nullable();
            $table->decimal('amount', 10, 2)->default(0);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('card_orders', function (Blueprint $table) {
            $table->dropForeign(['nfc_design_id']);
            $table->dropColumn(['nfc_design_id', 'payment_method', 'payment_status', 'payment_proof_path', 'amount']);
        });
    }
};
