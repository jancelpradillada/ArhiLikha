<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('portfolios', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('template_id')->constrained('portfolio_templates')->onDelete('restrict');
            $table->json('custom_data');  // user-filled content keyed by template section slugs
            $table->timestamps();

            $table->unique('user_id'); // one portfolio per user
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('portfolios');
    }
};
