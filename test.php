<?php
use Illuminate\Support\Facades\DB;

DB::statement('DROP TABLE IF EXISTS order_items');
DB::statement('DROP TABLE IF EXISTS orders');
DB::table('migrations')->where('migration', 'like', '%order_items%')->delete();
DB::table('migrations')->where('migration', 'like', '%orders%')->delete();
echo "Cleanup done\n";
