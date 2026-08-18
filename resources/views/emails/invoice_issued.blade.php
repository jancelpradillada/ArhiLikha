<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Invoice Issued</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <h2>Hello {{ $order->customer_name }},</h2>
    
    <p>An official invoice has been issued for your recent order <strong>#{{ str_pad($order->id, 5, '0', STR_PAD_LEFT) }}</strong>.</p>
    
    <p>Please find the attached PDF document for your reference and records.</p>
    
    <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
        <tr>
            <td style="padding: 10px; border: 1px solid #ddd;"><strong>Invoice Number:</strong></td>
            <td style="padding: 10px; border: 1px solid #ddd;">{{ $order->invoice_number }}</td>
        </tr>
        <tr>
            <td style="padding: 10px; border: 1px solid #ddd;"><strong>Date Issued:</strong></td>
            <td style="padding: 10px; border: 1px solid #ddd;">{{ $order->invoice_issued_at->format('F d, Y') }}</td>
        </tr>
        <tr>
            <td style="padding: 10px; border: 1px solid #ddd;"><strong>Amount Due:</strong></td>
            <td style="padding: 10px; border: 1px solid #ddd;">&#8369;{{ number_format($order->total, 2) }}</td>
        </tr>
    </table>

    <br>
    <p>Thank you for your business!</p>
    
    <p>Best regards,<br>
    {{ $order->seller->name ?? 'Store Team' }}</p>
</body>
</html>
