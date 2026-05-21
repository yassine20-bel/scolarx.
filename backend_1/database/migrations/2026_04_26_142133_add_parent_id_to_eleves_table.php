<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('eleves', function (Blueprint $blueprint) {
            $blueprint->foreignId('parent_id')->nullable()->constrained('users')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('eleves', function (Blueprint $blueprint) {
            $blueprint->dropConstrainedForeignId('parent_id');
        });
    }
};
