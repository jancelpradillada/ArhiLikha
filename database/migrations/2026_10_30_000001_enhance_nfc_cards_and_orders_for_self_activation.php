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
        // 1. Enhance nfc_cards table
        Schema::table('nfc_cards', function (Blueprint $table) {
            if (!Schema::hasColumn('nfc_cards', 'card_uid')) {
                $table->string('card_uid')->nullable()->unique()->after('id');
            }
            if (!Schema::hasColumn('nfc_cards', 'order_id')) {
                $table->foreignId('order_id')->nullable()->after('user_id')->constrained('card_orders')->nullOnDelete();
            }
            if (!Schema::hasColumn('nfc_cards', 'activation_token')) {
                $table->string('activation_token', 128)->nullable()->unique()->after('activation_code');
            }
            if (!Schema::hasColumn('nfc_cards', 'activation_token_hash')) {
                $table->string('activation_token_hash', 128)->nullable()->index()->after('activation_token');
            }
            if (!Schema::hasColumn('nfc_cards', 'activation_expires_at')) {
                $table->timestamp('activation_expires_at')->nullable()->after('card_label');
            }
            if (!Schema::hasColumn('nfc_cards', 'activation_started_at')) {
                $table->timestamp('activation_started_at')->nullable()->after('activation_expires_at');
            }
            if (!Schema::hasColumn('nfc_cards', 'shipped_at')) {
                $table->timestamp('shipped_at')->nullable()->after('activated_at');
            }
            if (!Schema::hasColumn('nfc_cards', 'delivered_at')) {
                $table->timestamp('delivered_at')->nullable()->after('shipped_at');
            }
            if (!Schema::hasColumn('nfc_cards', 'last_used_at')) {
                $table->timestamp('last_used_at')->nullable()->after('delivered_at');
            }
            if (!Schema::hasColumn('nfc_cards', 'activation_method')) {
                $table->string('activation_method', 32)->nullable()->after('last_used_at'); // nfc, qr, web, admin
            }
            if (!Schema::hasColumn('nfc_cards', 'activated_by')) {
                $table->foreignId('activated_by')->nullable()->after('activation_method')->constrained('users')->nullOnDelete();
            }
            if (!Schema::hasColumn('nfc_cards', 'activation_ip')) {
                $table->string('activation_ip', 64)->nullable()->after('activated_by');
            }
            if (!Schema::hasColumn('nfc_cards', 'user_agent')) {
                $table->text('user_agent')->nullable()->after('activation_ip');
            }
            if (!Schema::hasColumn('nfc_cards', 'otp_code_hash')) {
                $table->string('otp_code_hash', 128)->nullable()->after('user_agent');
            }
            if (!Schema::hasColumn('nfc_cards', 'otp_expires_at')) {
                $table->timestamp('otp_expires_at')->nullable()->after('otp_code_hash');
            }
            if (!Schema::hasColumn('nfc_cards', 'otp_attempts')) {
                $table->unsignedTinyInteger('otp_attempts')->default(0)->after('otp_expires_at');
            }
        });

        // Modify status column on nfc_cards to string to support all new lifecycle states
        // while preserving existing values ('unassigned', 'pending_activation', 'active')
        // Using raw statement for maximum compatibility across MySQL/MariaDB
        if (\Illuminate\Support\Facades\DB::getDriverName() === 'mysql') {
            \Illuminate\Support\Facades\DB::statement(
                "ALTER TABLE `nfc_cards` MODIFY `status` VARCHAR(50) NOT NULL DEFAULT 'unassigned'"
            );
        }

        // 2. Enhance card_orders table
        Schema::table('card_orders', function (Blueprint $table) {
            if (!Schema::hasColumn('card_orders', 'tracking_number')) {
                $table->string('tracking_number')->nullable()->after('admin_notes');
            }
            if (!Schema::hasColumn('card_orders', 'courier_name')) {
                $table->string('courier_name')->nullable()->after('tracking_number');
            }
            if (!Schema::hasColumn('card_orders', 'shipped_at')) {
                $table->timestamp('shipped_at')->nullable()->after('courier_name');
            }
            if (!Schema::hasColumn('card_orders', 'delivered_at')) {
                $table->timestamp('delivered_at')->nullable()->after('shipped_at');
            }
        });

        // 3. Create card_activation_logs table (Audit Trail)
        if (!Schema::hasTable('card_activation_logs')) {
            Schema::create('card_activation_logs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('card_id')->nullable()->constrained('nfc_cards')->cascadeOnDelete();
                $table->foreignId('order_id')->nullable()->constrained('card_orders')->nullOnDelete();
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->foreignId('actor_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('event', 50); // CARD_CREATED, CARD_ASSIGNED, CARD_PREPARED, CARD_SHIPPED, CARD_DELIVERED, ACTIVATION_STARTED, ACTIVATION_VERIFIED, CARD_ACTIVATED, CARD_SUSPENDED, CARD_REVOKED, CARD_REPLACED, ADMIN_OVERRIDE
                $table->string('method', 30)->nullable(); // nfc, qr, web, admin
                $table->string('ip_address', 64)->nullable();
                $table->text('user_agent')->nullable();
                $table->json('metadata')->nullable();
                $table->timestamps();

                $table->index(['card_id', 'created_at']);
                $table->index(['event', 'created_at']);
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('card_activation_logs');

        Schema::table('card_orders', function (Blueprint $table) {
            $table->dropColumn(['tracking_number', 'courier_name', 'shipped_at', 'delivered_at']);
        });

        Schema::table('nfc_cards', function (Blueprint $table) {
            $table->dropForeign(['order_id']);
            $table->dropForeign(['activated_by']);
            $table->dropColumn([
                'card_uid',
                'order_id',
                'activation_token',
                'activation_token_hash',
                'activation_expires_at',
                'activation_started_at',
                'shipped_at',
                'delivered_at',
                'last_used_at',
                'activation_method',
                'activated_by',
                'activation_ip',
                'user_agent',
                'otp_code_hash',
                'otp_expires_at',
                'otp_attempts',
            ]);
        });
    }
};

