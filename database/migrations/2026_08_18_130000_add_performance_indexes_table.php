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
        Schema::table('messages', function (Blueprint $table) {
            $table->index(['receiver_id', 'is_read'], 'idx_messages_receiver_read');
            $table->index(['sender_id', 'receiver_id', 'created_at'], 'idx_messages_conversation');
        });

        Schema::table('profile_hits', function (Blueprint $table) {
            $table->index(['user_id', 'action_type', 'created_at'], 'idx_profile_hits_analytics');
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->index(['seller_user_id', 'created_at'], 'idx_orders_seller_created');
        });

        Schema::table('card_orders', function (Blueprint $table) {
            $table->index(['payment_status', 'updated_at'], 'idx_card_orders_payment_updated');
            $table->index(['status', 'created_at'], 'idx_card_orders_status_created');
        });

        Schema::table('leads', function (Blueprint $table) {
            $table->index(['business_user_id', 'created_at'], 'idx_leads_business_created');
        });

        Schema::table('store_reports', function (Blueprint $table) {
            $table->index(['seller_user_id', 'status'], 'idx_store_reports_seller_status');
        });

        Schema::table('products', function (Blueprint $table) {
            $table->index(['user_id', 'created_at'], 'idx_products_user_created');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('messages', function (Blueprint $table) {
            $table->dropIndex('idx_messages_receiver_read');
            $table->dropIndex('idx_messages_conversation');
        });

        Schema::table('profile_hits', function (Blueprint $table) {
            $table->dropIndex('idx_profile_hits_analytics');
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->dropIndex('idx_orders_seller_created');
        });

        Schema::table('card_orders', function (Blueprint $table) {
            $table->dropIndex('idx_card_orders_payment_updated');
            $table->dropIndex('idx_card_orders_status_created');
        });

        Schema::table('leads', function (Blueprint $table) {
            $table->dropIndex('idx_leads_business_created');
        });

        Schema::table('store_reports', function (Blueprint $table) {
            $table->dropIndex('idx_store_reports_seller_status');
        });

        Schema::table('products', function (Blueprint $table) {
            $table->dropIndex('idx_products_user_created');
        });
    }
};
