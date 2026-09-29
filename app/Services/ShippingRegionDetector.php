<?php

namespace App\Services;

class ShippingRegionDetector
{
    /**
     * Metro Manila (NCR) cities, municipality, and common keywords.
     */
    public const METRO_MANILA_KEYWORDS = [
        'metro manila',
        'national capital region',
        'ncr',
        'bgc',
        'bonifacio global city',
        'caloocan',
        'las pinas',
        'las piñas',
        'makati',
        'malabon',
        'mandaluyong',
        'manila',
        'marikina',
        'muntinlupa',
        'navotas',
        'paranaque',
        'parañaque',
        'pasay',
        'pasig',
        'pateros',
        'quezon city',
        'qc',
        'san juan',
        'taguig',
        'valenzuela',
    ];

    /**
     * Non-NCR provinces, cities, and regions in the Philippines.
     */
    public const PROVINCIAL_KEYWORDS = [
        'abra', 'agusan', 'aklan', 'albay', 'antique', 'apayao', 'aurora', 'bacolod', 'baguio',
        'basilan', 'bataan', 'batanes', 'batangas', 'benguet', 'biliran', 'bohol', 'boracay',
        'bukidnon', 'bulacan', 'cagayan', 'cagayan de oro', 'cdo', 'camarines', 'camiguin',
        'capiz', 'catanduanes', 'cavite', 'cebu', 'compostela', 'cotabato', 'davao', 'dinagat',
        'general santos', 'gensan', 'guimaras', 'ifugao', 'ilocos', 'iloilo', 'isabela',
        'kalinga', 'la union', 'laguna', 'lanao', 'leyte', 'lucena', 'maguindanao', 'marinduque',
        'masbate', 'mindoro', 'misamis', 'mountain province', 'negros', 'nueva ecija',
        'nueva vizcaya', 'palawan', 'pampanga', 'pangasinan', 'puerto princesa', 'quezon province',
        'quirino', 'rizal', 'romblon', 'samar', 'sarangani', 'siquijor', 'sorsogon', 'south cotabato',
        'sultan kudarat', 'sulu', 'surigao', 'tacloban', 'tarlac', 'tawi-tawi', 'zambales',
        'zamboanga'
    ];

    /**
     * Detect whether a Philippine address is inside Metro Manila or provincial.
     */
    public static function detect(string $address): string
    {
        $normalized = ' ' . mb_strtolower(trim($address)) . ' ';
        // Replace punctuation with spaces for word matching
        $clean = preg_replace('/[^\p{L}\p{N}\s]/u', ' ', $normalized);
        $clean = preg_replace('/\s+/', ' ', $clean);

        // Check if an explicit province or non-NCR region keyword is present
        foreach (self::PROVINCIAL_KEYWORDS as $provincial) {
            if (self::containsPhrase($clean, $provincial)) {
                return 'provincial';
            }
        }

        // Check if a Metro Manila city/keyword is present
        foreach (self::METRO_MANILA_KEYWORDS as $metro) {
            if (self::containsPhrase($clean, $metro)) {
                return 'metro_manila';
            }
        }

        // Default to provincial if not recognized as Metro Manila
        return 'provincial';
    }

    private static function containsPhrase(string $haystack, string $phrase): bool
    {
        // Word boundary match
        $pattern = '/\b' . preg_quote($phrase, '/') . '\b/i';
        return (bool) preg_match($pattern, $haystack);
    }
}
