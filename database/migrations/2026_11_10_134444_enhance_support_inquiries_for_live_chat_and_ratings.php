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
        Schema::table('support_inquiries', function (Blueprint $table) {
            $table->unsignedTinyInteger('rating')->nullable()->after('status'); // 1 to 5 stars
            $table->text('rating_feedback')->nullable()->after('rating');
            $table->timestamp('rated_at')->nullable()->after('rating_feedback');
            $table->timestamp('closed_at')->nullable()->after('rated_at');
            $table->foreignId('closed_by_id')->nullable()->after('closed_at')->constrained('users')->nullOnDelete();
        });

        Schema::create('support_inquiry_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('support_inquiry_id')->constrained('support_inquiries')->cascadeOnDelete();
            $table->enum('sender_type', ['guest', 'staff'])->default('guest');
            $table->foreignId('staff_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('message');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('support_inquiry_messages');

        Schema::table('support_inquiries', function (Blueprint $table) {
            $table->dropForeign(['closed_by_id']);
            $table->dropColumn(['rating', 'rating_feedback', 'rated_at', 'closed_at', 'closed_by_id']);
        });
    }
};
