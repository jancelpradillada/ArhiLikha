<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pricing_plans', function (Blueprint $table) {
            $table->id();
            $table->string('tier');                   // e.g. "Personal"
            $table->string('price');                  // e.g. "₱149"
            $table->string('period')->default('/mo'); // e.g. "/mo"
            $table->string('tagline')->nullable();
            $table->string('gradient');               // Tailwind classes e.g. "from-slate-800 to-slate-900"
            $table->string('border_class');           // Tailwind border class
            $table->string('badge')->nullable();      // e.g. "Most Popular"
            $table->json('card_features');            // Array of strings for the card bullet list
            $table->json('compare_features');         // Array of {name, value} for the comparison table
            $table->string('cta_label');              // e.g. "Get Personal"
            $table->string('cta_style');              // Tailwind classes for the CTA button
            $table->boolean('is_highlighted')->default(false);
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pricing_plans');
    }
};
