<?php

namespace App\Notifications;

use App\Models\StoreReport;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class StoreReportSubmitted extends Notification
{
    use Queueable;

    public StoreReport $report;

    public function __construct(StoreReport $report)
    {
        $this->report = $report;
    }

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toArray($notifiable): array
    {
        $productName = $this->report->product ? $this->report->product->name : 'Store';
        return [
            'type'             => 'store_report',
            'title'            => 'Issue Report Filed',
            'message'          => "A customer reported an issue regarding {$productName}: {$this->report->reason}.",
            'updater_name'     => $this->report->reporter_name ?? 'Customer',
            'updater_username' => 'customer',
            'updater_avatar'   => null,
            'report_id'        => $this->report->id,
            'seller_id'        => $this->report->seller_user_id,
            'reason'           => $this->report->reason,
            'details'          => $this->report->details,
            'action_url'       => $notifiable->isAdmin() ? '/admin/dashboard' : '/dashboard/store',
        ];
    }
}
