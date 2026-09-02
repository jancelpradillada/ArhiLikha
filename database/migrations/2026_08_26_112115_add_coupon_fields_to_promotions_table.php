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
        Schema::table('promotions', function (Blueprint $table) {
            $table->string('code', 50)->nullable()->unique()->after('title');
            $table->enum('discount_type', ['percentage', 'fixed'])->nullable()->after('code');
            $table->decimal('discount_value', 10, 2)->nullable()->after('discount_type');
            $table->unsignedInteger('max_uses')->nullable()->after('discount_value');
            $table->unsignedInteger('used_count')->default(0)->after('max_uses');
            $table->timestamp('expires_at')->nullable()->after('used_count');
        });
    }

    public function down(): void
    {
        Schema::table('promotions', function (Blueprint $table) {
            $table->dropColumn(['code', 'discount_type', 'discount_value', 'max_uses', 'used_count', 'expires_at']);
        });
    }
};
