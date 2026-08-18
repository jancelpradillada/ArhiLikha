<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('portfolio_templates', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();    // e.g. "minimal", "creative", "corporate"
            $table->text('description')->nullable();
            $table->string('preview_image')->nullable(); // thumbnail shown in template picker
            $table->json('layout_config');               // defines sections & field schema
            $table->boolean('is_published')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('portfolio_templates');
    }
};
