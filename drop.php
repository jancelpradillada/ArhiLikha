<?php
use Illuminate\Support\Facades\DB;

DB::statement('DROP TABLE IF EXISTS order_items');
DB::statement('DROP TABLE IF EXISTS orders');
echo "Tables dropped\n";
