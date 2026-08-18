<?php

namespace App\Notifications;

use App\Models\StoreReport;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class StoreReportReminder extends Notification
{
    use Queueable;

    public StoreReport $report;
    public string $customMessage;
    public string $adminName;

    public function __construct(StoreReport $report, string $customMessage, string $adminName = 'System Admin')
    {
        $this->report = $report;
        $this->customMessage = $customMessage;
        $this->adminName = $adminName;
    }

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toArray($notifiable): array
    {
        $productName = $this->report->product ? $this->report->product->name : 'Store';
        return [
            'type'             => 'store_report_reminder',
            'title'            => "Admin Reminder: Report #{$this->report->id}",
            'message'          => $this->customMessage,
            'updater_name'     => $this->adminName,
            'updater_username' => 'admin',
            'updater_avatar'   => null,
            'report_id'        => $this->report->id,
            'seller_id'        => $this->report->seller_user_id,
            'reason'           => $this->report->reason,
            'details'          => $this->report->details,
            'action_url'       => '/dashboard/store',
        ];
    }
}
