<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CardActivationLog;
use App\Models\CardOrder;
use App\Models\NfcCard;
use App\Models\User;
use App\Services\CardActivationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class CardOrderController extends Controller
{
    public function __construct(
        protected CardActivationService $activationService
    ) {}

    public function index(Request $request)
    {
        // 1. Query Customer Orders with server-side filters
        $ordersQuery = CardOrder::with([
            'user.parentAccount', 
            'business', 
            'nfcDesign',
            'nfcCard.logs.actor',
            'nfcCards',
        ]);

        if ($request->filled('search')) {
            $search = trim($request->input('search'));
            $ordersQuery->where(function ($q) use ($search) {
                $q->where('shipping_name', 'like', "%{$search}%")
                  ->orWhere('contact_number', 'like', "%{$search}%")
                  ->orWhere('shipping_address', 'like', "%{$search}%")
                  ->orWhere('id', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($uq) use ($search) {
                      $uq->where('name', 'like', "%{$search}%")
                         ->orWhere('email', 'like', "%{$search}%")
                         ->orWhere('username', 'like', "%{$search}%");
                  })
                  ->orWhereHas('nfcCard', function ($cq) use ($search) {
                      $cq->where('card_uid', 'like', "%{$search}%")
                         ->orWhere('activation_code', 'like', "%{$search}%");
                  });
            });
        }

        if ($request->filled('status')) {
            $status = $request->input('status');
            if ($status === 'pending_ongoing') {
                $ordersQuery->whereNotIn('status', ['completed', 'cancelled']);
            } elseif (in_array($status, ['pending', 'processing', 'shipped', 'completed', 'cancelled'], true)) {
                $ordersQuery->where('status', $status);
            }
        }

        if ($request->filled('type')) {
            $type = $request->input('type');
            if ($type === 'team') {
                $ordersQuery->where(function ($q) {
                    $q->where('order_type', 'team')
                      ->orWhereNotNull('business_id');
                });
            } elseif ($type === 'individual') {
                $ordersQuery->where(function ($q) {
                    $q->whereNull('order_type')->orWhere('order_type', '!=', 'team');
                })->whereNull('business_id');
            }
        }

        if ($request->filled('card_status')) {
            $cardStatus = $request->input('card_status');
            if ($cardStatus === 'awaiting_activation') {
                $ordersQuery->whereHas('nfcCard', function ($q) {
                    $q->whereIn('status', [
                        NfcCard::STATUS_READY_TO_SHIP,
                        NfcCard::STATUS_SHIPPED,
                        NfcCard::STATUS_DELIVERED,
                        NfcCard::STATUS_AWAITING_ACTIVATION,
                        NfcCard::STATUS_PREPARING,
                        NfcCard::STATUS_ASSIGNED,
                    ]);
                });
            } elseif ($cardStatus === 'active') {
                $ordersQuery->whereHas('nfcCard', function ($q) {
                    $q->where('status', NfcCard::STATUS_ACTIVE);
                });
            } elseif ($cardStatus === 'suspended') {
                $ordersQuery->whereHas('nfcCard', function ($q) {
                    $q->where('status', NfcCard::STATUS_SUSPENDED);
                });
            } elseif ($cardStatus === 'replacement') {
                $ordersQuery->where(function ($q) {
                    $q->whereHas('nfcCard', function ($cq) {
                        $cq->where('status', NfcCard::STATUS_REPLACEMENT);
                    })->orWhereHas('nfcCards', function ($cq) {
                        $cq->where('status', NfcCard::STATUS_REPLACEMENT);
                    });
                });
            }
        }

        $orders = $ordersQuery->latest()->paginate(15)->withQueryString();

        // 2. Query Blank Stock Inventory with server-side search & filters
        $inventoryQuery = NfcCard::whereNull('order_id')
            ->with(['user', 'logs.actor']);

        if ($request->filled('inventory_search')) {
            $invSearch = trim($request->input('inventory_search'));
            $inventoryQuery->where(function ($q) use ($invSearch) {
                $q->where('card_uid', 'like', "%{$invSearch}%")
                  ->orWhere('card_label', 'like', "%{$invSearch}%")
                  ->orWhere('activation_code', 'like', "%{$invSearch}%")
                  ->orWhereHas('user', function ($uq) use ($invSearch) {
                      $uq->where('name', 'like', "%{$invSearch}%")
                         ->orWhere('email', 'like', "%{$invSearch}%")
                         ->orWhere('username', 'like', "%{$invSearch}%");
                  });
            });
        } elseif ($request->filled('search') && !$request->filled('tab')) {
            $invSearch = trim($request->input('search'));
            $inventoryQuery->where(function ($q) use ($invSearch) {
                $q->where('card_uid', 'like', "%{$invSearch}%")
                  ->orWhere('card_label', 'like', "%{$invSearch}%")
                  ->orWhere('activation_code', 'like', "%{$invSearch}%")
                  ->orWhereHas('user', function ($uq) use ($invSearch) {
                      $uq->where('name', 'like', "%{$invSearch}%")
                         ->orWhere('email', 'like', "%{$invSearch}%")
                         ->orWhere('username', 'like', "%{$invSearch}%");
                  });
            });
        }

        if ($request->filled('inventory_type') && in_array($request->input('inventory_type'), ['personal', 'business'], true)) {
            $inventoryQuery->where('account_type', $request->input('inventory_type'));
        }

        if ($request->filled('inventory_status')) {
            $invStatus = $request->input('inventory_status');
            if ($invStatus === 'active') {
                $inventoryQuery->where('status', NfcCard::STATUS_ACTIVE);
            } elseif ($invStatus === 'unassigned') {
                $inventoryQuery->where('status', NfcCard::STATUS_UNASSIGNED);
            } elseif ($invStatus === 'revoked') {
                $inventoryQuery->whereIn('status', [NfcCard::STATUS_REVOKED, NfcCard::STATUS_CANCELLED]);
            }
        }

        $inventoryCards = $inventoryQuery->latest()->paginate(30, ['*'], 'inventory_page')->withQueryString();

        $users = User::orderBy('name')->get(['id', 'name', 'email', 'system_role']);
        $designs = \App\Models\NfcDesign::orderBy('name')->get(['id', 'name', 'price']);

        // Available blank cards ready to be linked to customer orders
        $unassignedStockCards = NfcCard::whereNull('order_id')
            ->where('status', NfcCard::STATUS_UNASSIGNED)
            ->latest()
            ->get(['id', 'card_uid', 'account_type', 'card_label']);

        // Active physical hardware cards in circulation/stock (excludes decommissioned replacements and revoked tags)
        $physicalCardsCount = NfcCard::whereNotIn('status', [
            NfcCard::STATUS_REPLACEMENT,
            NfcCard::STATUS_REVOKED,
            NfcCard::STATUS_CANCELLED,
        ])->count();

        // Activation Overview KPI Stats
        $activationStats = [
            'total_cards'         => $physicalCardsCount,
            'unassigned_stock'    => NfcCard::whereNull('order_id')->where('status', NfcCard::STATUS_UNASSIGNED)->count(),
            'awaiting_activation' => NfcCard::whereIn('status', [
                NfcCard::STATUS_READY_TO_SHIP,
                NfcCard::STATUS_SHIPPED,
                NfcCard::STATUS_DELIVERED,
                NfcCard::STATUS_AWAITING_ACTIVATION,
                NfcCard::STATUS_PREPARING,
            ])->count(),
            'activated'           => NfcCard::where('status', NfcCard::STATUS_ACTIVE)->count(),
            'suspended'           => NfcCard::where('status', NfcCard::STATUS_SUSPENDED)->count(),
            'replacement'         => NfcCard::whereIn('status', [NfcCard::STATUS_REPLACEMENT, NfcCard::STATUS_LOST])->count(),
        ];

        $filters = $request->only(['search', 'status', 'type', 'card_status', 'inventory_search', 'inventory_type', 'inventory_status', 'tab']);
        if (empty($filters['tab'])) {
            if ($request->filled('inventory_search')) {
                $filters['tab'] = 'inventory';
            } elseif ($request->filled('search') && $orders->total() === 0 && $inventoryCards->total() > 0) {
                $filters['tab'] = 'inventory';
                $filters['inventory_search'] = $request->input('search');
            }
        }

        return Inertia::render('Admin/CardOrders', [
            'orders'               => $orders,
            'inventoryCards'       => $inventoryCards,
            'unassignedStockCards' => $unassignedStockCards,
            'users'                => $users,
            'designs'              => $designs,
            'activationStats'      => $activationStats,
            'filters'              => $filters,
        ]);
    }

    /**
     * Admin/Staff generates blank unassigned cards in bulk or individually for inventory/handouts.
     */
    public function generateBlankCards(Request $request)
    {
        $validated = $request->validate([
            'quantity'     => 'required|integer|min:1|max:100',
            'account_type' => 'required|in:personal,business',
            'label'        => 'nullable|string|max:100',
        ]);

        $cards = $this->activationService->generateBlankCardsBatch(
            quantity: $validated['quantity'],
            accountType: $validated['account_type'],
            label: $validated['label'] ?? null,
            actor: $request->user()
        );

        $count = count($cards);
        $typeLabel = ucfirst($validated['account_type']);
        return back()->with('success', "Generated {$count} blank {$typeLabel} Smart Card(s) ready for encoding and handouts.");
    }

    /**
     * Update order status & payment status.
     * Note: Admin cannot manually activate customer NFC cards via this route.
     */
    public function update(Request $request, CardOrder $cardOrder)
    {
        $isCash = function (?string $method): bool {
            if (!$method) return false;
            $m = strtolower(trim($method));
            return $m === 'cash' || $m === 'cod' || str_contains($m, 'cash') || $m === 'in-person' || $m === 'in person';
        };

        $rules = [
            'status'            => 'required|in:pending,processing,shipped,completed,cancelled',
            'payment_status'    => 'required|in:pending,paid,failed,refunded',
            'payment_method'    => 'nullable|string|max:255',
            'payment_reference' => 'nullable|string|max:255',
        ];

        $paymentMethod = $request->input('payment_method') ?: $cardOrder->payment_method;
        if ($request->input('payment_status') === 'paid' && !$isCash($paymentMethod)) {
            $rules['payment_reference'] = 'required|string|max:255';
        }

        $validated = $request->validate($rules);

        \Illuminate\Support\Facades\DB::transaction(function () use ($cardOrder, $validated) {
            $cardOrder->status         = $validated['status'];
            $cardOrder->payment_status = $validated['payment_status'];
            if (array_key_exists('payment_method', $validated) && !empty($validated['payment_method'])) {
                $cardOrder->payment_method = $validated['payment_method'];
            }
            if (array_key_exists('payment_reference', $validated)) {
                $cardOrder->payment_reference = $validated['payment_reference'];
            }
            $cardOrder->save();

            // 1. Auto-provision card on paid payment status (even for manual orders with null user_id)
            if ($validated['payment_status'] === 'paid') {
                if ($cardOrder->user) {
                    $design = $cardOrder->nfcDesign;
                    if ($design && $design->account_type === 'business') {
                        $cardOrder->user->account_type = 'business';
                        $cardOrder->user->save();
                    }
                }

                // Automatically provision card if not yet provisioned
                if (!$cardOrder->nfcCard) {
                    $this->activationService->provisionCardForOrder($cardOrder, auth()->user());
                }
            }

            // 2. Synchronize hardware card lifecycle when order status changes via table dropdown
            $card = $cardOrder->nfcCard;
            if ($card) {
                if ($validated['status'] === 'shipped' && in_array($card->status, [
                    NfcCard::STATUS_PREPARING,
                    NfcCard::STATUS_READY_TO_SHIP,
                    NfcCard::STATUS_UNASSIGNED,
                    NfcCard::STATUS_ASSIGNED,
                ], true)) {
                    $card->update([
                        'status'     => NfcCard::STATUS_SHIPPED,
                        'shipped_at' => now(),
                    ]);
                    CardActivationLog::record(
                        event: 'CARD_SHIPPED',
                        cardId: $card->id,
                        orderId: $cardOrder->id,
                        userId: $cardOrder->user_id,
                        actorId: auth()->id(),
                        method: 'admin_dropdown',
                        metadata: ['order_status' => 'shipped']
                    );
                } elseif ($validated['status'] === 'completed' && in_array($card->status, [
                    NfcCard::STATUS_PREPARING,
                    NfcCard::STATUS_READY_TO_SHIP,
                    NfcCard::STATUS_SHIPPED,
                    NfcCard::STATUS_UNASSIGNED,
                    NfcCard::STATUS_ASSIGNED,
                ], true)) {
                    $card->update([
                        'status'       => NfcCard::STATUS_AWAITING_ACTIVATION,
                        'delivered_at' => now(),
                    ]);
                    CardActivationLog::record(
                        event: 'CARD_DELIVERED',
                        cardId: $card->id,
                        orderId: $cardOrder->id,
                        userId: $cardOrder->user_id,
                        actorId: auth()->id(),
                        method: 'admin_dropdown',
                        metadata: ['order_status' => 'completed']
                    );
                } elseif ($validated['status'] === 'cancelled' && $card->status !== NfcCard::STATUS_ACTIVE) {
                    $card->update([
                        'status' => NfcCard::STATUS_CANCELLED,
                    ]);
                    CardActivationLog::record(
                        event: 'CARD_CANCELLED',
                        cardId: $card->id,
                        orderId: $cardOrder->id,
                        userId: $cardOrder->user_id,
                        actorId: auth()->id(),
                        method: 'admin_dropdown',
                        metadata: ['order_status' => 'cancelled']
                    );
                }
            }
        });

        return back()->with('success', 'Order status updated successfully.');
    }

    /**
     * Admin assigns an existing unassigned blank stock card to this order.
     */
    public function assignCard(Request $request, CardOrder $cardOrder)
    {
        $validated = $request->validate([
            'card_id' => 'required|exists:nfc_cards,id',
        ]);

        $card = NfcCard::where('id', $validated['card_id'])
            ->whereNull('order_id')
            ->where('status', NfcCard::STATUS_UNASSIGNED)
            ->firstOrFail();

        $this->activationService->assignStockCardToOrder($card, $cardOrder, auth()->user());

        return back()->with('success', "Card {$card->card_uid} successfully assigned to Order #{$cardOrder->id}.");
    }

    /**
     * Admin provisions the card: assigns UID, generates activation token & NDEF/QR URL.
     */
    public function provision(Request $request, CardOrder $cardOrder)
    {
        $accountType = $request->input('account_type');
        $card = $this->activationService->provisionCardForOrder($cardOrder, auth()->user(), $accountType);

        return back()->with('success', "Card {$card->card_uid} provisioned as " . ucfirst($card->account_type) . " card with secure activation token.");
    }

    /**
     * Admin marks card as Ready to Ship.
     */
    public function readyToShip(NfcCard $card)
    {
        $this->activationService->markReadyToShip($card, auth()->user());

        return back()->with('success', "Card {$card->card_uid} marked as Ready to Ship.");
    }

    /**
     * Admin records shipping information and courier expenses.
     */
    public function ship(Request $request, CardOrder $cardOrder)
    {
        $validated = $request->validate([
            'tracking_number'      => 'required|string|max:100',
            'courier_name'         => 'nullable|string|max:100',
            'actual_shipping_cost' => 'nullable|numeric|min:0',
            'courier_receipt_no'   => 'nullable|string|max:100',
            'courier_receipt'      => 'nullable|file|mimes:jpeg,png,jpg,webp,pdf|max:5120',
        ]);

        $card = $cardOrder->nfcCard;
        if (!$card) {
            $card = $this->activationService->provisionCardForOrder($cardOrder, auth()->user());
        }

        $courierName = $validated['courier_name'] ?? 'Standard Express';

        $this->activationService->markShipped(
            card: $card,
            trackingNumber: $validated['tracking_number'],
            courier: $courierName,
            actor: auth()->user()
        );

        $updateData = [];
        if (array_key_exists('actual_shipping_cost', $validated)) {
            $updateData['actual_shipping_cost'] = $validated['actual_shipping_cost'];
        }
        if (array_key_exists('courier_receipt_no', $validated)) {
            $updateData['courier_receipt_no'] = $validated['courier_receipt_no'];
        }
        if ($request->hasFile('courier_receipt')) {
            if ($cardOrder->courier_receipt_path && Storage::disk('public')->exists($cardOrder->courier_receipt_path)) {
                Storage::disk('public')->delete($cardOrder->courier_receipt_path);
            }
            $updateData['courier_receipt_path'] = $request->file('courier_receipt')->store('courier_receipts', 'public');
        }

        if (!empty($updateData)) {
            $cardOrder->update($updateData);
        }

        return back()->with('success', "Order #{$cardOrder->id} marked as Shipped.");
    }

    /**
     * Admin/Staff encodes or updates courier drop-off receipt details and actual expenses.
     */
    public function recordCourierExpense(Request $request, CardOrder $cardOrder)
    {
        $validated = $request->validate([
            'courier_name'         => 'required|string|max:100',
            'tracking_number'      => 'required|string|max:100',
            'actual_shipping_cost' => 'required|numeric|min:0',
            'courier_receipt_no'   => 'nullable|string|max:100',
            'courier_receipt'      => 'nullable|file|mimes:jpeg,png,jpg,webp,pdf|max:5120',
        ]);

        $updateData = [
            'courier_name'         => $validated['courier_name'],
            'tracking_number'      => $validated['tracking_number'],
            'actual_shipping_cost' => $validated['actual_shipping_cost'],
            'courier_receipt_no'   => $validated['courier_receipt_no'] ?? null,
        ];

        if ($request->hasFile('courier_receipt')) {
            if ($cardOrder->courier_receipt_path && Storage::disk('public')->exists($cardOrder->courier_receipt_path)) {
                Storage::disk('public')->delete($cardOrder->courier_receipt_path);
            }
            $updateData['courier_receipt_path'] = $request->file('courier_receipt')->store('courier_receipts', 'public');
        }

        // If order was not yet marked shipped, set it to shipped as it has now been dropped off at the courier
        if ($cardOrder->status !== 'completed' && $cardOrder->status !== 'shipped') {
            $updateData['status'] = 'shipped';
            $updateData['shipped_at'] = now();

            $card = $cardOrder->nfcCard;
            if (!$card) {
                $card = $this->activationService->provisionCardForOrder($cardOrder, auth()->user());
            }
            if ($card && in_array($card->status, [NfcCard::STATUS_PREPARING, NfcCard::STATUS_READY_TO_SHIP, NfcCard::STATUS_ASSIGNED, NfcCard::STATUS_UNASSIGNED], true)) {
                $card->update([
                    'status' => NfcCard::STATUS_SHIPPED,
                    'shipped_at' => now(),
                ]);
            }
        }

        $cardOrder->update($updateData);

        return back()->with('success', "Courier drop-off receipt & expense recorded for Order #{$cardOrder->id}.");
    }

    /**
     * Admin marks card as Delivered.
     */
    public function deliver(CardOrder $cardOrder)
    {
        $card = $cardOrder->nfcCard;
        if ($card) {
            $this->activationService->markDelivered($card, auth()->user());
        } else {
            $cardOrder->update(['delivered_at' => now()]);
        }

        return back()->with('success', "Order #{$cardOrder->id} marked as Delivered / Awaiting Customer Activation.");
    }

    /**
     * Admin card lifecycle governance actions (suspend, revoke, replace, emergency override).
     */
    public function cardAction(Request $request, NfcCard $card)
    {
        $action = $request->input('action');
        $reason = $request->input('reason', '');
        $actor  = $request->user();

        switch ($action) {
            case 'suspend':
                $this->activationService->suspendCard($card, $reason, $actor);
                return back()->with('success', "Card {$card->card_uid} suspended.");

            case 'unsuspend':
            case 'enable':
                $this->activationService->unsuspendCard($card, $reason, $actor);
                return back()->with('success', "Card {$card->card_uid} has been re-enabled.");

            case 'revoke':
                $this->activationService->revokeCard($card, $reason, $actor);
                return back()->with('success', "Card {$card->card_uid} revoked.");

            case 'set_account_type':
                $type = $request->input('account_type');
                if (!in_array($type, ['personal', 'business'])) {
                    return back()->withErrors(['account_type' => 'Invalid account type. Allowed: personal, business.']);
                }
                $this->activationService->updateAccountType($card, $type, $actor);
                return back()->with('success', "Card {$card->card_uid} configured as {$type} account card.");

            case 'replace':
                $newCard = $this->activationService->issueReplacement($card, $reason, $actor);
                return back()->with('success', "Old card revoked. Replacement card {$newCard->card_uid} created.");

            case 'override_activate':
                if ($actor->system_role !== 'admin') {
                    abort(403, 'Elevated administrator permissions required for override.');
                }
                if (empty(trim($reason))) {
                    return back()->withErrors(['reason' => 'A mandatory justification reason is required for administrative override.']);
                }
                $this->activationService->adminOverride($card, $actor, $reason, $request->ip());
                return back()->with('success', "Admin override executed for card {$card->card_uid}.");

            default:
                return back()->withErrors(['action' => 'Invalid action requested.']);
        }
    }

    public function store(Request $request)
    {
        $isCash = function (?string $method): bool {
            if (!$method) return false;
            $m = strtolower(trim($method));
            return $m === 'cash' || $m === 'cod' || str_contains($m, 'cash') || $m === 'in-person' || $m === 'in person';
        };

        $rules = [
            'user_id'           => 'nullable|exists:users,id',
            'nfc_design_id'     => 'nullable|exists:nfc_designs,id',
            'card_id'           => 'nullable|exists:nfc_cards,id',
            'account_type'      => 'nullable|in:personal,business',
            'shipping_name'     => 'required|string|max:255',
            'shipping_address'  => 'nullable|string',
            'shipping_region'   => 'nullable|in:metro_manila,provincial',
            'shipping_fee'      => 'nullable|numeric|min:0',
            'contact_number'    => 'nullable|string|max:255',
            'status'            => 'required|in:pending,processing,shipped,completed,cancelled',
            'payment_status'    => 'required|in:pending,paid,failed,refunded',
            'amount'            => 'required|numeric|min:0',
            'payment_method'    => 'nullable|string|max:255',
            'payment_reference' => 'nullable|string|max:255',
        ];

        if ($request->input('payment_status') === 'paid' && !$isCash($request->input('payment_method'))) {
            $rules['payment_reference'] = 'required|string|max:255';
        }

        $validated = $request->validate($rules);

        $order = CardOrder::create([
            'user_id'           => $validated['user_id'] ?? null,
            'nfc_design_id'     => $validated['nfc_design_id'] ?? null,
            'shipping_name'     => $validated['shipping_name'],
            'shipping_address'  => !empty($validated['shipping_address']) ? $validated['shipping_address'] : 'In-person Handout / Store Pickup',
            'shipping_region'   => $validated['shipping_region'] ?? 'metro_manila',
            'shipping_fee'      => $validated['shipping_fee'] ?? 0,
            'contact_number'    => !empty($validated['contact_number']) ? $validated['contact_number'] : 'N/A',
            'status'            => $validated['status'],
            'payment_status'    => $validated['payment_status'],
            'amount'            => $validated['amount'],
            'payment_method'    => $validated['payment_method'] ?? 'manual',
            'payment_reference' => $validated['payment_reference'] ?? null,
        ]);

        if (!empty($validated['user_id']) && $validated['payment_status'] === 'paid') {
            $user = User::find($validated['user_id']);
            $design = \App\Models\NfcDesign::find($validated['nfc_design_id'] ?? null);
            
            if ($user && $design && $design->account_type === 'business') {
                $user->account_type = 'business';
                $user->save();
            }
        }

        // Attach from pre-printed blank stock if specified, otherwise provision new card on paid
        if (!empty($validated['card_id'])) {
            $stockCard = NfcCard::where('id', $validated['card_id'])
                ->whereNull('order_id')
                ->where('status', NfcCard::STATUS_UNASSIGNED)
                ->first();

            if ($stockCard) {
                if (!empty($validated['account_type'])) {
                    $stockCard->update(['account_type' => $validated['account_type']]);
                }
                $this->activationService->assignStockCardToOrder($stockCard, $order, auth()->user());
            }
        } elseif ($validated['payment_status'] === 'paid') {
            $this->activationService->provisionCardForOrder($order, auth()->user(), $validated['account_type'] ?? null);
        }

        return back()->with('success', 'Manual order created and card provisioned.');
    }

    public function uploadPhoto(Request $request, CardOrder $cardOrder)
    {
        $request->validate([
            'card_photo' => 'required|image|mimes:jpeg,png,jpg,webp|max:10240',
        ]);

        if ($cardOrder->physical_card_photo_path) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete($cardOrder->physical_card_photo_path);
        }

        $path = $request->file('card_photo')->store('physical_cards', 'public');
        $cardOrder->physical_card_photo_path = $path;
        $cardOrder->save();

        if ($cardOrder->user) {
            $profileData = $cardOrder->user->profile_data ?? [];
            $profileData['physical_card_photo'] = '/storage/' . $path;
            $cardOrder->user->profile_data = $profileData;
            $cardOrder->user->save();
        }

        return back()->with('success', 'Physical card photo uploaded successfully.');
    }

    public function deletePhoto(CardOrder $cardOrder)
    {
        if ($cardOrder->physical_card_photo_path) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete($cardOrder->physical_card_photo_path);
            $cardOrder->physical_card_photo_path = null;
            $cardOrder->save();

            if ($cardOrder->user) {
                $profileData = $cardOrder->user->profile_data ?? [];
                unset($profileData['physical_card_photo']);
                $cardOrder->user->profile_data = $profileData;
                $cardOrder->user->save();
            }
        }

        return back()->with('success', 'Physical card photo removed.');
    }
}
