<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('landing_features', function (Blueprint $table) {
            $table->id();
            $table->string('icon');
            $table->string('title');
            $table->string('tagline')->nullable();
            $table->text('description');
            $table->json('perks')->nullable();     // ["perk one","perk two","perk three"]
            $table->string('gradient');             // Tailwind gradient classes e.g. "from-violet-500 to-purple-600"
            $table->string('glow_color')->nullable(); // CSS rgba for box-shadow
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('landing_features');
    }
};
