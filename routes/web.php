<?php

use App\Http\Controllers\CardActivationController;
use App\Http\Controllers\ConnectionController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FileUploadController;
use App\Http\Controllers\LeadController;
use App\Http\Controllers\MarketingController;
use App\Http\Controllers\OnboardingController;
use App\Http\Controllers\PaymentDetailsController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\PublicProfileController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Admin\LandingFeatureController;
use App\Http\Controllers\DashboardLeadController;
use App\Http\Controllers\Admin\LandingPricingController;
use App\Http\Controllers\Admin\PromotionController;

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/

Route::get('/', [MarketingController::class, 'index'])->name('home');
Route::get('/features', [MarketingController::class, 'features'])->name('features');
Route::get('/pricing',  [MarketingController::class, 'pricing'])->name('pricing');
Route::get('/offers',   [MarketingController::class, 'offers'])->name('offers');

// Public Guest Support Inquiries & Live Chat
Route::post('/api/public-inquiry', [\App\Http\Controllers\SupportInquiryController::class, 'store'])->middleware('throttle:5,1')->name('support.inquiry.store');
Route::get('/inquiry/{token}', [\App\Http\Controllers\SupportInquiryController::class, 'showGuest'])->name('support.inquiry.guest');
Route::get('/api/inquiry/{token}/messages', [\App\Http\Controllers\SupportInquiryController::class, 'getMessages'])->name('support.inquiry.messages');
Route::post('/api/inquiry/{token}/messages', [\App\Http\Controllers\SupportInquiryController::class, 'sendGuestMessage'])->middleware('throttle:30,1')->name('support.inquiry.send_message');
Route::post('/api/inquiry/{token}/rate', [\App\Http\Controllers\SupportInquiryController::class, 'rateInquiry'])->name('support.inquiry.rate');

// Public Profile Routes
Route::get('/p/{username}', [\App\Http\Controllers\PublicProfileController::class, 'show'])->name('public.profile');
Route::get('/p/{username}/portfolio', [\App\Http\Controllers\PublicProfileController::class, 'portfolio'])->name('public.portfolio');
Route::get('/p/{username}/vcard', [\App\Http\Controllers\VCardController::class, 'download'])->name('public.vcard');
Route::post('/p/{username}/record-location', [\App\Http\Controllers\PublicProfileController::class, 'recordLocation'])->middleware('throttle:30,1')->name('public.record-location');

// Public Meeting Booking Routes
Route::get('/meet/{username}', [\App\Http\Controllers\PublicMeetingController::class, 'show'])->name('public.meet.show');
Route::get('/book/{username}', [\App\Http\Controllers\PublicMeetingController::class, 'show'])->name('public.book.show');
Route::get('/api/meet/{username}/slots', [\App\Http\Controllers\PublicMeetingController::class, 'getSlots'])->name('public.meet.slots');
Route::post('/meet/{username}/book', [\App\Http\Controllers\PublicMeetingController::class, 'store'])->middleware('throttle:10,1')->name('public.meet.book');
Route::get('/meet/booking/{token}', [\App\Http\Controllers\PublicMeetingController::class, 'confirmation'])->name('public.meet.confirmation');
Route::post('/meet/booking/{token}/cancel', [\App\Http\Controllers\PublicMeetingController::class, 'cancel'])->middleware('throttle:10,1')->name('public.meet.cancel');
Route::get('/meet/booking/{token}/ical', [\App\Http\Controllers\PublicMeetingController::class, 'downloadIcal'])->name('public.meet.ical');

// Public Store Routes
Route::middleware(['store.enabled'])->group(function () {
    Route::get('/p/{username}/store', [\App\Http\Controllers\PublicStoreController::class, 'show'])->name('public.store');
    Route::get('/p/{username}/store/checkout', [\App\Http\Controllers\PublicStoreController::class, 'checkout'])->name('public.store.checkout');
    Route::post('/p/{username}/store/promo/validate', [\App\Http\Controllers\PromoCodeController::class, 'validateCode'])->middleware('throttle:10,1')->name('public.store.promo.validate');
    Route::post('/p/{username}/store/order', [\App\Http\Controllers\PublicStoreController::class, 'placeOrder'])->middleware('throttle:10,1')->name('public.store.order.place');
    Route::get('/p/{username}/store/order/{order_token}', [\App\Http\Controllers\PublicStoreController::class, 'confirmation'])->name('public.store.confirmation');
    Route::get('/p/{username}/store/order/{order_token}/invoice-pdf', [\App\Http\Controllers\PublicStoreController::class, 'downloadInvoicePdf'])->name('public.store.invoice.pdf');

    // Product Reviews (public)
    Route::get('/p/{username}/store/reviews/{productId}', [\App\Http\Controllers\ProductReviewController::class, 'index'])->name('public.store.reviews.index');
    Route::post('/p/{username}/store/reviews/{productId}', [\App\Http\Controllers\ProductReviewController::class, 'store'])->middleware('throttle:5,1')->name('public.store.reviews.store');

    // Quote Requests (public)
    Route::post('/p/{username}/store/quote/{productId}', [\App\Http\Controllers\QuoteRequestController::class, 'store'])->middleware('throttle:5,1')->name('public.store.quote.store');

    // Store Issue Reporting (public)
    Route::post('/p/{username}/store/report', [\App\Http\Controllers\StoreReportController::class, 'store'])->middleware('throttle:5,1')->name('public.store.report.store');
});

// Lead Capture (AJAX/JSON)
Route::post('/leads', [LeadController::class, 'store'])->middleware('throttle:10,1')->name('leads.store');

// Self-Serve NFC Card Activation (public — works before login)
Route::get('/activate-card/{token}', [CardActivationController::class, 'show'])->name('card.activate.show');
Route::get('/activate/{code}', [CardActivationController::class, 'show'])->name('card.activate.legacy');
Route::post('/activate-card/{token}/activate', [CardActivationController::class, 'activate'])->middleware('throttle:15,1')->name('card.activate.confirm');
Route::post('/activate/{code}', [CardActivationController::class, 'activate'])->middleware('throttle:15,1')->name('card.activate.legacy_confirm');
Route::post('/activate-card/{token}/send-otp', [CardActivationController::class, 'sendOtp'])->middleware('throttle:5,1')->name('card.activate.send_otp');
Route::post('/activate-card/{token}/verify-otp', [CardActivationController::class, 'verifyOtp'])->middleware('throttle:10,1')->name('card.activate.verify_otp');

/*
|--------------------------------------------------------------------------
| Authenticated User Routes
|--------------------------------------------------------------------------
*/

Route::get('/dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

Route::middleware(['auth', 'verified'])->group(function () {

    // ── Onboarding Wizard ────────────────────────────────────────────────
    Route::get('/onboarding', [OnboardingController::class, 'index'])->name('onboarding.index');
    Route::post('/onboarding/account-type', [OnboardingController::class, 'saveAccountType'])->name('onboarding.account-type');
    Route::post('/onboarding/profile', [OnboardingController::class, 'saveProfile'])->name('onboarding.profile');
    Route::post('/onboarding/plan', [OnboardingController::class, 'savePlan'])->name('onboarding.plan');
    Route::post('/onboarding/shipping', [OnboardingController::class, 'saveShipping'])->name('onboarding.shipping');
    Route::post('/onboarding/skip', [OnboardingController::class, 'skip'])->name('onboarding.skip');

    // Profile settings (Breeze)
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    
    Route::patch('/profile/data', [\App\Http\Controllers\ProfileDataController::class, 'update'])->name('profile.data.update');
    Route::get('/profile/privacy/export', [\App\Http\Controllers\ProfileDataController::class, 'exportData'])->name('profile.privacy.export');

    // My Network / Connections
    Route::get('/dashboard/network', [ConnectionController::class, 'index'])->name('network.index');
    Route::post('/connections', [ConnectionController::class, 'store'])->middleware('throttle:30,1')->name('connections.store');
    Route::delete('/connections/{connectedUserId}', [ConnectionController::class, 'destroy'])->name('connections.destroy');

    // Notifications
    Route::get('/api/notifications', [\App\Http\Controllers\NotificationController::class, 'index'])->name('notifications.index');
    Route::post('/api/notifications/mark-all-read', [\App\Http\Controllers\NotificationController::class, 'markAllAsRead'])->name('notifications.markAllRead');
    Route::post('/api/notifications/{id}/mark-read', [\App\Http\Controllers\NotificationController::class, 'markAsRead'])->name('notifications.markRead');

    Route::get('/dashboard/analytics', [\App\Http\Controllers\AnalyticsController::class, 'index'])->name('dashboard.analytics');

    // Portfolio Dashboard
    Route::get('/dashboard/portfolio', [\App\Http\Controllers\PortfolioController::class, 'edit'])->name('portfolio.edit');
    Route::patch('/dashboard/portfolio', [\App\Http\Controllers\PortfolioController::class, 'update'])->name('portfolio.update');

    // Team Management (Business Accounts)
    Route::get('/dashboard/team', [\App\Http\Controllers\TeamController::class, 'index'])->name('dashboard.team.index');
    Route::post('/dashboard/team', [\App\Http\Controllers\TeamController::class, 'store'])->name('dashboard.team.store');
    Route::put('/dashboard/team/{member}', [\App\Http\Controllers\TeamController::class, 'update'])->name('dashboard.team.update');
    Route::patch('/dashboard/team/{member}/status', [\App\Http\Controllers\TeamController::class, 'toggleStatus'])->name('dashboard.team.toggle-status');
    Route::post('/dashboard/team/{member}/offboard', [\App\Http\Controllers\TeamController::class, 'offboard'])->name('dashboard.team.offboard');
    Route::post('/dashboard/team/{member}/assign-card', [\App\Http\Controllers\TeamController::class, 'assignCard'])->name('dashboard.team.assign-card');
    Route::delete('/dashboard/team/{member}', [\App\Http\Controllers\TeamController::class, 'destroy'])->name('dashboard.team.destroy');

    // Leads Dashboard
    Route::get('/dashboard/leads', [DashboardLeadController::class, 'index'])->name('dashboard.leads.index');
    Route::get('/dashboard/leads/export', [DashboardLeadController::class, 'exportCsv'])->name('dashboard.leads.export');
    Route::get('/dashboard/leads/{lead}/vcard', [DashboardLeadController::class, 'downloadVCard'])->name('dashboard.leads.vcard');
    Route::delete('/dashboard/leads/{lead}', [DashboardLeadController::class, 'destroy'])->name('dashboard.leads.destroy');

    // QR Vault / Payment Details — BUG-13: extracted to QrVaultController
    Route::get('/dashboard/qr-vault', [\App\Http\Controllers\QrVaultController::class, 'index'])->name('dashboard.qrvault');
    Route::patch('/profile/payment-details', [PaymentDetailsController::class, 'update'])->name('payment-details.update');

    // Card Orders & Customer Activation Setup
    Route::get('/dashboard/card-orders', [\App\Http\Controllers\CardOrderController::class, 'create'])->name('dashboard.card-orders');
    Route::post('/dashboard/card-orders', [\App\Http\Controllers\CardOrderController::class, 'store'])->name('card-orders.store');
    Route::post('/dashboard/card-orders/{cardOrder}/update', [\App\Http\Controllers\CardOrderController::class, 'update'])->name('card-orders.update');
    Route::post('/dashboard/card-orders/{cardOrder}/acknowledge', [\App\Http\Controllers\CardOrderController::class, 'acknowledgeDelivery'])->name('card-orders.acknowledge');
    Route::get('/dashboard/card-setup', [\App\Http\Controllers\CardActivationController::class, 'setup'])->name('dashboard.card-setup');
    Route::post('/dashboard/card-setup/save', [\App\Http\Controllers\CardActivationController::class, 'saveStep'])->name('dashboard.card-setup.save');

    // Store (Products & Orders & Quotes)
    Route::middleware(['store.enabled'])->group(function () {
        Route::get('/dashboard/store', [\App\Http\Controllers\ProductController::class, 'index'])->name('store.index');
        Route::post('/dashboard/store', [\App\Http\Controllers\ProductController::class, 'store'])->name('store.store');
        Route::post('/dashboard/store/{product}', [\App\Http\Controllers\ProductController::class, 'update'])->name('store.update'); // Post for multipart form data
        Route::delete('/dashboard/store/{product}', [\App\Http\Controllers\ProductController::class, 'destroy'])->name('store.destroy');

        // Seller Orders
        Route::get('/dashboard/orders', [\App\Http\Controllers\DashboardOrderController::class, 'index'])->name('dashboard.orders.index');
        Route::patch('/dashboard/orders/{order}', [\App\Http\Controllers\DashboardOrderController::class, 'update'])->name('dashboard.orders.update');
        Route::patch('/dashboard/orders/{order}/items', [\App\Http\Controllers\DashboardOrderController::class, 'updateItems'])->name('dashboard.orders.items.update');
        Route::post('/dashboard/orders/{order}/invoice', [\App\Http\Controllers\DashboardOrderController::class, 'issueInvoice'])->name('dashboard.orders.invoice.issue');

        // Buyer Purchases (Shopee-style My Purchases)
        Route::get('/dashboard/purchases', [\App\Http\Controllers\BuyerPurchaseController::class, 'index'])->name('purchases.index');
        Route::post('/dashboard/purchases/{order}/cancel', [\App\Http\Controllers\BuyerPurchaseController::class, 'cancel'])->name('purchases.cancel');

        // Quote Requests
        Route::get('/dashboard/quotes', [\App\Http\Controllers\QuoteRequestController::class, 'index'])->name('dashboard.quotes.index');
        Route::patch('/dashboard/quotes/{quoteRequest}', [\App\Http\Controllers\QuoteRequestController::class, 'update'])->name('dashboard.quotes.update');
        Route::delete('/dashboard/quotes/{quoteRequest}', [\App\Http\Controllers\QuoteRequestController::class, 'destroy'])->name('dashboard.quotes.destroy');
        Route::post('/dashboard/quotes/{quoteRequest}/convert', [\App\Http\Controllers\QuoteRequestController::class, 'convertToOrder'])->name('dashboard.quotes.convert');

        // Customer Issue Reports (Seller Management)
        Route::patch('/dashboard/reports/{report}', [\App\Http\Controllers\StoreReportController::class, 'updateStatus'])->name('dashboard.reports.update');
    });

    // Chat & Support Desk
    Route::get('/dashboard/chat', [\App\Http\Controllers\ChatController::class, 'index'])->name('chat.index');
    Route::get('/api/chat-connections', [\App\Http\Controllers\ChatController::class, 'getConnections'])->name('chat.connections');
    Route::get('/api/chat/{contact}', [\App\Http\Controllers\ChatController::class, 'show'])->name('chat.show');
    Route::post('/api/chat', [\App\Http\Controllers\ChatController::class, 'store'])->middleware('throttle:60,1')->name('chat.store');
    Route::post('/admin/support-inquiries/{inquiry}/reply', [\App\Http\Controllers\SupportInquiryController::class, 'reply'])->name('admin.support-inquiries.reply');
    Route::post('/admin/support-inquiries/{inquiry}/close', [\App\Http\Controllers\SupportInquiryController::class, 'close'])->name('admin.support-inquiries.close');
    Route::get('/admin/support/ratings', [\App\Http\Controllers\SupportInquiryController::class, 'ratingsReport'])->name('admin.support.ratings');

    // Meeting Booking Management (Personal Account & Host Hub)
    Route::get('/dashboard/meetings', [\App\Http\Controllers\MeetingManagementController::class, 'index'])->name('dashboard.meetings.index');
    Route::post('/dashboard/meetings/types', [\App\Http\Controllers\MeetingManagementController::class, 'storeType'])->name('dashboard.meetings.types.store');
    Route::patch('/dashboard/meetings/types/{id}', [\App\Http\Controllers\MeetingManagementController::class, 'updateType'])->name('dashboard.meetings.types.update');
    Route::delete('/dashboard/meetings/types/{id}', [\App\Http\Controllers\MeetingManagementController::class, 'destroyType'])->name('dashboard.meetings.types.destroy');
    Route::post('/dashboard/meetings/availability', [\App\Http\Controllers\MeetingManagementController::class, 'updateAvailability'])->name('dashboard.meetings.availability.update');
    Route::post('/dashboard/meetings/blocked', [\App\Http\Controllers\MeetingManagementController::class, 'storeBlockedTime'])->name('dashboard.meetings.blocked.store');
    Route::delete('/dashboard/meetings/blocked/{id}', [\App\Http\Controllers\MeetingManagementController::class, 'destroyBlockedTime'])->name('dashboard.meetings.blocked.destroy');
    Route::patch('/dashboard/meetings/bookings/{id}/status', [\App\Http\Controllers\MeetingManagementController::class, 'updateBookingStatus'])->name('dashboard.meetings.bookings.status');
    Route::post('/dashboard/meetings/google-meet-link', [\App\Http\Controllers\MeetingManagementController::class, 'updateGoogleMeetLink'])->name('dashboard.meetings.google-meet-link');

    // Admin Routes
    Route::middleware([\App\Http\Middleware\AdminMiddleware::class])->group(function () {
        Route::get('/admin/dashboard', [\App\Http\Controllers\Admin\DashboardController::class, 'index'])->name('admin.dashboard');

        Route::get('/admin/portfolios', [\App\Http\Controllers\Admin\PortfolioController::class, 'index'])->name('admin.portfolios.index');
        Route::patch('/admin/portfolios/{user}/toggle-moderate', [\App\Http\Controllers\Admin\PortfolioController::class, 'toggleModerate'])->name('admin.portfolios.toggle-moderate');
        Route::delete('/admin/portfolios/{user}', [\App\Http\Controllers\Admin\PortfolioController::class, 'destroy'])->name('admin.portfolios.destroy');

        // ── Portfolio Templates ────────────────────────────────────────────
        Route::get('/admin/portfolio-templates', [\App\Http\Controllers\Admin\PortfolioController::class, 'templates'])->name('admin.portfolio-templates.index');
        Route::post('/admin/portfolio-templates', [\App\Http\Controllers\Admin\PortfolioController::class, 'storeTemplate'])->name('admin.portfolio-templates.store');
        Route::patch('/admin/portfolio-templates/{template}', [\App\Http\Controllers\Admin\PortfolioController::class, 'updateTemplate'])->name('admin.portfolio-templates.update');
        Route::post('/admin/portfolio-templates/{template}/toggle-publish', [\App\Http\Controllers\Admin\PortfolioController::class, 'togglePublish'])->name('admin.portfolio-templates.toggle-publish');
        Route::delete('/admin/portfolio-templates/{template}', [\App\Http\Controllers\Admin\PortfolioController::class, 'destroyTemplate'])->name('admin.portfolio-templates.destroy');


        // Store Management & Reports (Admin)
        Route::middleware(['store.enabled'])->group(function () {
            Route::get('/admin/stores', [\App\Http\Controllers\Admin\StoreController::class, 'index'])->name('admin.stores.index');
            Route::patch('/admin/stores/{product}/toggle-active', [\App\Http\Controllers\Admin\StoreController::class, 'toggleActive'])->name('admin.stores.toggle-active');
            Route::delete('/admin/stores/{product}', [\App\Http\Controllers\Admin\StoreController::class, 'destroy'])->name('admin.stores.destroy');

            Route::get('/admin/store-orders', [\App\Http\Controllers\Admin\StoreOrderController::class, 'index'])->name('admin.store-orders.index');
            Route::patch('/admin/store-orders/{order}/status', [\App\Http\Controllers\Admin\StoreOrderController::class, 'updateStatus'])->name('admin.store-orders.status');

            Route::get('/admin/reports', [\App\Http\Controllers\StoreReportController::class, 'index'])->name('admin.reports.index');
            Route::patch('/admin/reports/{report}', [\App\Http\Controllers\StoreReportController::class, 'updateStatus'])->name('admin.reports.update');
            Route::post('/admin/reports/{report}/remind', [\App\Http\Controllers\StoreReportController::class, 'remindSeller'])->name('admin.reports.remind');
        });

        Route::get('/admin/settings', [\App\Http\Controllers\Admin\SettingsController::class, 'index'])->name('admin.settings.index');
        Route::patch('/admin/settings', [\App\Http\Controllers\Admin\SettingsController::class, 'update'])->name('admin.settings.update');

        Route::get('/admin/users', [\App\Http\Controllers\Admin\UserController::class, 'index'])->name('admin.users.index');
        Route::post('/admin/users', [\App\Http\Controllers\Admin\UserController::class, 'store'])->name('admin.users.store');
        Route::patch('/admin/users/{user}', [\App\Http\Controllers\Admin\UserController::class, 'update'])->name('admin.users.update');
        Route::delete('/admin/users/{user}', [\App\Http\Controllers\Admin\UserController::class, 'destroy'])->name('admin.users.destroy');
        Route::patch('/admin/users/{user}/account-type', [\App\Http\Controllers\Admin\UserController::class, 'updateAccountType'])->name('admin.users.update_account_type');
        Route::patch('/admin/users/{user}/toggle-status', [\App\Http\Controllers\Admin\UserController::class, 'toggleStatus'])->name('admin.users.toggle_status');
        // ── Financial Records & Sales Audit ─────────────────────────────
        Route::get('/admin/finance', [\App\Http\Controllers\Admin\FinancialAuditController::class, 'index'])->name('admin.finance.index');
        Route::patch('/admin/finance/{type}/{id}/audit', [\App\Http\Controllers\Admin\FinancialAuditController::class, 'auditPayment'])->name('admin.finance.audit');
        Route::get('/admin/finance/export', [\App\Http\Controllers\Admin\FinancialAuditController::class, 'exportCsv'])->name('admin.finance.export');

        Route::get('/admin/card-orders', [\App\Http\Controllers\Admin\CardOrderController::class, 'index'])->name('admin.card-orders.index');
        Route::post('/admin/card-orders', [\App\Http\Controllers\Admin\CardOrderController::class, 'store'])->name('admin.card-orders.store');
        Route::patch('/admin/card-orders/{cardOrder}', [\App\Http\Controllers\Admin\CardOrderController::class, 'update'])->name('admin.card-orders.update');
        Route::post('/admin/card-orders/{cardOrder}/photo', [\App\Http\Controllers\Admin\CardOrderController::class, 'uploadPhoto'])->name('admin.card-orders.upload_photo');
        Route::delete('/admin/card-orders/{cardOrder}/photo', [\App\Http\Controllers\Admin\CardOrderController::class, 'deletePhoto'])->name('admin.card-orders.delete_photo');
        Route::post('/admin/card-orders/{cardOrder}/provision', [\App\Http\Controllers\Admin\CardOrderController::class, 'provision'])->name('admin.card-orders.provision');
        Route::post('/admin/card-orders/{cardOrder}/assign-card', [\App\Http\Controllers\Admin\CardOrderController::class, 'assignCard'])->name('admin.card-orders.assign_card');
        Route::post('/admin/card-orders/{cardOrder}/ship', [\App\Http\Controllers\Admin\CardOrderController::class, 'ship'])->name('admin.card-orders.ship');
        Route::post('/admin/card-orders/{cardOrder}/courier-expense', [\App\Http\Controllers\Admin\CardOrderController::class, 'recordCourierExpense'])->name('admin.card-orders.courier_expense');
        Route::post('/admin/card-orders/{cardOrder}/deliver', [\App\Http\Controllers\Admin\CardOrderController::class, 'deliver'])->name('admin.card-orders.deliver');
        Route::post('/admin/cards/{card}/ready-to-ship', [\App\Http\Controllers\Admin\CardOrderController::class, 'readyToShip'])->name('admin.cards.ready_to_ship');
        Route::post('/admin/cards/{card}/action', [\App\Http\Controllers\Admin\CardOrderController::class, 'cardAction'])->name('admin.cards.action');
        Route::post('/admin/cards/generate-blank', [\App\Http\Controllers\Admin\CardOrderController::class, 'generateBlankCards'])->name('admin.cards.generate_blank');

        Route::get('/admin/nfc-designs', [\App\Http\Controllers\Admin\NfcDesignController::class, 'index'])->name('admin.nfc-designs.index');
        Route::post('/admin/nfc-designs', [\App\Http\Controllers\Admin\NfcDesignController::class, 'store'])->name('admin.nfc-designs.store');
        Route::post('/admin/nfc-designs/{nfcDesign}', [\App\Http\Controllers\Admin\NfcDesignController::class, 'update'])->name('admin.nfc-designs.update');
        Route::delete('/admin/nfc-designs/{nfcDesign}', [\App\Http\Controllers\Admin\NfcDesignController::class, 'destroy'])->name('admin.nfc-designs.destroy');

        // ── Landing Content ───────────────────────────────────────────────
        Route::get('/admin/landing/features', [LandingFeatureController::class, 'index'])->name('admin.landing.features.index');
        Route::post('/admin/landing/features', [LandingFeatureController::class, 'store'])->name('admin.landing.features.store');
        Route::patch('/admin/landing/features/{feature}', [LandingFeatureController::class, 'update'])->name('admin.landing.features.update');
        Route::delete('/admin/landing/features/{feature}', [LandingFeatureController::class, 'destroy'])->name('admin.landing.features.destroy');

        Route::get('/admin/landing/pricing', [LandingPricingController::class, 'index'])->name('admin.landing.pricing.index');
        Route::post('/admin/landing/pricing', [LandingPricingController::class, 'store'])->name('admin.landing.pricing.store');
        Route::patch('/admin/landing/pricing/{plan}', [LandingPricingController::class, 'update'])->name('admin.landing.pricing.update');
        Route::delete('/admin/landing/pricing/{plan}', [LandingPricingController::class, 'destroy'])->name('admin.landing.pricing.destroy');

        // ── Promotions ────────────────────────────────────────────────────
        Route::get('/admin/promotions', [PromotionController::class, 'index'])->name('admin.promotions.index');
        Route::post('/admin/promotions', [PromotionController::class, 'store'])->name('admin.promotions.store');
        Route::patch('/admin/promotions/{promotion}', [PromotionController::class, 'update'])->name('admin.promotions.update');
        Route::delete('/admin/promotions/{promotion}', [PromotionController::class, 'destroy'])->name('admin.promotions.destroy');
    });

    // ── File Uploads ────────────────────────────────────────────────────
    Route::prefix('upload')->name('upload.')->group(function () {
        Route::post('/avatar', [FileUploadController::class, 'uploadAvatar'])->name('avatar');
        Route::post('/cover-photo', [FileUploadController::class, 'uploadCoverPhoto'])->name('cover-photo');
        Route::post('/portfolio-image', [FileUploadController::class, 'uploadPortfolioImage'])->name('portfolio-image');
        Route::post('/bank-qr', [FileUploadController::class, 'uploadBankQR'])->name('bank-qr');
        Route::post('/canva-design', [FileUploadController::class, 'uploadCanvaDesign'])->name('canva-design');
        Route::post('/payment-account-qr', [FileUploadController::class, 'uploadPaymentAccountQR'])->name('payment-account-qr');
        Route::delete('/file', [FileUploadController::class, 'deleteFile'])->name('file.delete');
    });
});

require __DIR__.'/auth.php';
