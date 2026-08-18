<?php
use Illuminate\Support\Facades\DB;

DB::table('migrations')->insert([
    'migration' => '2026_07_02_062408_create_card_orders_table',
    'batch' => 8
]);
echo "Restored card_orders migration record\n";
