<?php
$b64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
$png = base64_decode($b64);
file_put_contents(__DIR__ . '/public/pwa-192x192.png', $png);
file_put_contents(__DIR__ . '/public/pwa-512x512.png', $png);
echo "Created base64 icons.";
