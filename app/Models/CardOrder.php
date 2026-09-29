<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CardOrder extends Model
{
    use HasFactory;

    protected $guarded = [];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function nfcDesign()
    {
        return $this->belongsTo(NfcDesign::class);
    }

    public function business()
    {
        return $this->belongsTo(User::class, 'business_id');
    }
}
