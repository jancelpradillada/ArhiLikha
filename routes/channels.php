<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('chat.{receiverId}', function ($user, $receiverId) {
    return (int) $user->id === (int) $receiverId;
});

// Feature 2: Real-time order notifications — only the seller or their parent can listen
Broadcast::channel('orders.{sellerId}', function ($user, $sellerId) {
    if ((int) $user->id === (int) $sellerId) {
        return true;
    }
    // Parent accounts can also listen to sub-account order channels
    if ($user->isParent()) {
        return $user->subAccounts()->where('id', $sellerId)->exists();
    }
    return false;
});
