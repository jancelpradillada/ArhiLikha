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
        Schema::create('meeting_types', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->string('name');
            $table->string('slug');
            $table->text('description')->nullable();
            $table->unsignedSmallInteger('duration_minutes')->default(30);
            $table->unsignedSmallInteger('buffer_before_minutes')->default(0);
            $table->unsignedSmallInteger('buffer_after_minutes')->default(15);
            $table->enum('location_type', ['google_meet', 'zoom', 'phone', 'in_person', 'custom'])->default('google_meet');
            $table->string('location_details')->nullable();
            $table->string('color', 20)->default('#8b5cf6');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['user_id', 'is_active']);
        });

        Schema::create('meeting_availability_rules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->unsignedTinyInteger('day_of_week'); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
            $table->time('start_time')->default('09:00:00');
            $table->time('end_time')->default('17:00:00');
            $table->boolean('is_available')->default(true);
            $table->timestamps();

            $table->unique(['user_id', 'day_of_week']);
        });

        Schema::create('meeting_blocked_times', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->dateTime('start_datetime');
            $table->dateTime('end_datetime');
            $table->string('reason')->nullable();
            $table->boolean('is_all_day')->default(false);
            $table->timestamps();

            $table->index(['user_id', 'start_datetime', 'end_datetime']);
        });

        Schema::create('meeting_bookings', function (Blueprint $table) {
            $table->id();
            $table->uuid('booking_token')->unique();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('meeting_type_id')->nullable()->constrained('meeting_types')->nullOnDelete();
            $table->string('visitor_name');
            $table->string('visitor_email');
            $table->string('visitor_phone')->nullable();
            $table->string('visitor_company')->nullable();
            $table->text('purpose')->nullable();
            $table->text('message')->nullable();
            $table->dateTime('start_datetime');
            $table->dateTime('end_datetime');
            $table->enum('status', ['confirmed', 'pending', 'cancelled', 'completed', 'rescheduled'])->default('confirmed');
            $table->text('cancellation_reason')->nullable();
            $table->string('cancelled_by')->nullable(); // 'host' or 'visitor'
            $table->string('google_meet_link')->nullable();
            $table->string('location_details')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'start_datetime', 'end_datetime']);
            $table->index(['user_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('meeting_bookings');
        Schema::dropIfExists('meeting_blocked_times');
        Schema::dropIfExists('meeting_availability_rules');
        Schema::dropIfExists('meeting_types');
    }
};
