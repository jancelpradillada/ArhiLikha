<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Invoice {{ $order->invoice_number }}</title>
    <style>
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #333;
            line-height: 1.5;
            font-size: 14px;
        }
        .header {
            width: 100%;
            margin-bottom: 40px;
        }
        .header td {
            vertical-align: top;
        }
        .company-info h1 {
            margin: 0;
            color: #1a202c;
            font-size: 28px;
        }
        .invoice-details {
            text-align: right;
        }
        .invoice-title {
            font-size: 36px;
            color: #4a5568;
            margin: 0;
            text-transform: uppercase;
        }
        .bill-to {
            margin-bottom: 30px;
        }
        .table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
        }
        .table th, .table td {
            padding: 12px;
            border-bottom: 1px solid #e2e8f0;
            text-align: left;
        }
        .table th {
            background-color: #f7fafc;
            font-weight: bold;
            color: #4a5568;
        }
        .table .text-right {
            text-align: right;
        }
        .totals {
            width: 50%;
            float: right;
        }
        .totals table {
            width: 100%;
            border-collapse: collapse;
        }
        .totals td {
            padding: 8px 12px;
            border-bottom: 1px solid #e2e8f0;
        }
        .totals .grand-total {
            font-weight: bold;
            font-size: 18px;
            color: #1a202c;
            background-color: #f7fafc;
        }
        .footer {
            clear: both;
            margin-top: 50px;
            text-align: center;
            font-size: 12px;
            color: #a0aec0;
            border-top: 1px solid #e2e8f0;
            padding-top: 20px;
        }
    </style>
</head>
<body>

    <table class="header">
        <tr>
            <td class="company-info">
                <h1>{{ $order->seller->name ?? 'Your Company' }}</h1>
                @if($order->seller && $order->seller->email)
                    <p>{{ $order->seller->email }}</p>
                @endif
            </td>
            <td class="invoice-details">
                <h2 class="invoice-title">Invoice</h2>
                <p>
                    <strong>Invoice #:</strong> {{ $order->invoice_number }}<br>
                    <strong>Date Issued:</strong> {{ $order->invoice_issued_at ? $order->invoice_issued_at->format('M d, Y') : '' }}<br>
                    @if($order->due_date)
                        <strong>Due Date:</strong> {{ $order->due_date->format('M d, Y') }}
                    @endif
                </p>
            </td>
        </tr>
    </table>

    <div class="bill-to">
        <h3>Bill To:</h3>
        <strong>{{ $order->customer_name }}</strong><br>
        {{ $order->customer_email }}<br>
        @if($order->customer_phone)
            {{ $order->customer_phone }}<br>
        @endif
        @if($order->shipping_address)
            <br>
            <strong>Shipping Address:</strong><br>
            {{ $order->shipping_address }}
        @endif
    </div>

    <table class="table">
        <thead>
            <tr>
                <th>Item Description</th>
                <th class="text-right">Qty</th>
                <th class="text-right">Price</th>
                <th class="text-right">Total</th>
            </tr>
        </thead>
        <tbody>
            @foreach($order->items as $item)
                <tr>
                    <td>
                        {{ $item->product_name }}
                        @if($item->listing_type)
                            <br><small style="color: #718096;">Type: {{ ucfirst($item->listing_type) }}</small>
                        @endif
                    </td>
                    <td class="text-right">{{ $item->quantity }}</td>
                    <td class="text-right">&#8369;{{ number_format($item->product_price, 2) }}</td>
                    <td class="text-right">&#8369;{{ number_format($item->line_total, 2) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div class="totals">
        <table>
            <tr>
                <td><strong>Subtotal</strong></td>
                <td class="text-right">&#8369;{{ number_format($order->subtotal, 2) }}</td>
            </tr>
            @if($order->discount_amount > 0)
                <tr>
                    <td><strong>Discount</strong></td>
                    <td class="text-right" style="color: red;">-&#8369;{{ number_format($order->discount_amount, 2) }}</td>
                </tr>
            @endif
            @if($order->tax_amount > 0)
                <tr>
                    <td><strong>Tax</strong></td>
                    <td class="text-right">&#8369;{{ number_format($order->tax_amount, 2) }}</td>
                </tr>
            @endif
            <tr class="grand-total">
                <td><strong>Grand Total</strong></td>
                <td class="text-right">&#8369;{{ number_format($order->total, 2) }}</td>
            </tr>
        </table>
    </div>

    <div class="footer">
        <p>Thank you for your business!</p>
        <p>This is a computer-generated document. No signature is required.</p>
    </div>

</body>
</html>
