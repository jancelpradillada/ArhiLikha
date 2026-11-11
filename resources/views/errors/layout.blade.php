<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('code') — @yield('title') | ArhiLikha</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800;900&family=JetBrains+Mono:wght@700&display=swap" rel="stylesheet">
    <style>
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }
        body {
            background-color: #000000;
            color: #FFFFFF;
            font-family: 'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            align-items: center;
            padding: 24px;
        }
        header {
            width: 100%;
            max-width: 600px;
            display: flex;
            justify-content: center;
            padding-top: 16px;
        }
        .brand {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            text-decoration: none;
            color: #FFFFFF;
        }
        .brand-badge {
            width: 32px;
            height: 32px;
            border-radius: 8px;
            background: #090A0F;
            border: 1px solid rgba(212, 175, 90, 0.35);
            display: flex;
            align-items: center;
            justify-content: center;
            color: #D4AF5A;
            font-weight: 900;
            font-size: 13px;
        }
        .brand-name {
            font-weight: 800;
            font-size: 16px;
            letter-spacing: -0.02em;
        }
        main {
            width: 100%;
            max-width: 440px;
            text-align: center;
            padding: 40px 0;
        }
        .status-code {
            font-size: 64px;
            font-weight: 900;
            color: #D4AF5A;
            font-family: 'JetBrains Mono', monospace;
            line-height: 1;
            margin-bottom: 16px;
            letter-spacing: -0.02em;
        }
        h1 {
            font-size: 24px;
            font-weight: 800;
            color: #FFFFFF;
            margin-bottom: 12px;
            letter-spacing: -0.02em;
        }
        p {
            font-size: 14px;
            color: #8E8B82;
            line-height: 1.6;
            margin-bottom: 28px;
        }
        .actions {
            display: flex;
            gap: 12px;
            justify-content: center;
            flex-wrap: wrap;
        }
        .btn-primary {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 10px 20px;
            border-radius: 10px;
            background-color: #D4AF5A;
            color: #000000;
            font-weight: 800;
            font-size: 13px;
            text-decoration: none;
            transition: all 0.2s;
            border: none;
            cursor: pointer;
        }
        .btn-primary:hover {
            background-color: #F4D58D;
        }
        .btn-secondary {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 10px 18px;
            border-radius: 10px;
            background-color: #090A0F;
            border: 1px solid rgba(212, 175, 90, 0.25);
            color: #E5E3DC;
            font-weight: 600;
            font-size: 13px;
            text-decoration: none;
            transition: all 0.2s;
            cursor: pointer;
        }
        .btn-secondary:hover {
            border-color: #D4AF5A;
            color: #FFFFFF;
        }
        footer {
            width: 100%;
            max-width: 600px;
            text-align: center;
            padding-bottom: 16px;
            font-size: 12px;
            color: #55534E;
        }
    </style>
</head>
<body>
    <header>
        <a href="/" class="brand">
            <div class="brand-badge">A</div>
            <span class="brand-name">ArhiLikha</span>
        </a>
    </header>

    <main>
        <div class="status-code">@yield('code')</div>
        <h1>@yield('title')</h1>
        <p>@yield('message')</p>
        <div class="actions">
            <a href="/" class="btn-primary">Return Home</a>
            <button type="button" onclick="window.history.length > 1 ? window.history.back() : window.location.href='/'" class="btn-secondary">Go Back</button>
        </div>
    </main>

    <footer>
        <p>&copy; {{ date('Y') }} ArhiLikha</p>
    </footer>
</body>
</html>
