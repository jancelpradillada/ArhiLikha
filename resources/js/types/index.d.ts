export interface User {
    id: number;
    name: string;
    username: string | null;
    email: string;
    email_verified_at?: string;
    system_role: 'user' | 'staff' | 'admin';
    account_type: 'personal' | 'business';
    parent_id?: number | null;
    profile_data?: ProfileData;
    nfc_active: boolean;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
    platform_settings?: {
        platform_name?: string;
        platform_tagline?: string;
        currency_symbol?: string;
        support_email?: string;
        store_enabled?: boolean;
    };
};

export interface Promotion {
    id: number;
    title: string;
    description: string | null;
    image_url: string | null;
    call_to_action_link: string | null;
    is_active: boolean;
}

export interface LandingFeature {
    id: number;
    icon: string;
    title: string;
    tagline: string | null;
    description: string;
    perks: string[] | null;
    gradient: string;
    glow_color: string | null;
    sort_order: number;
    is_active: boolean;
}

export interface CompareFeature {
    name: string;
    value: boolean | string;
}

export interface PricingPlan {
    id: number;
    tier: string;
    price: string;
    period: string;
    tagline: string | null;
    gradient: string;
    border_class: string;
    badge: string | null;
    card_features: string[];
    compare_features: CompareFeature[];
    cta_label: string;
    cta_style: string;
    is_highlighted: boolean;
    is_active: boolean;
    sort_order: number;
}

export interface ProfileData {
    avatar?: string;
    cover_photo?: string;
    job_title?: string;
    department?: string;
    industry?: string;
    tagline?: string;
    bio?: string;
    location?: string;
    website?: string;
    email?: string;
    phone?: string;
    socials?: {
        platform: string;
        url: string;
    }[];
    calendly_url?: string;
    google_meet_link?: string;
    seo_private?: boolean;
    address?: string;
    business_hours?: string;
    physical_card_photo?: string;
    privacy?: {
        show_phone?: boolean;
        show_email?: boolean;
        allow_vcard_download?: boolean;
        allow_direct_messaging?: boolean;
        search_engine_index?: boolean;
        require_lead_capture?: boolean;
        consent_agreed_at?: string;
        [key: string]: any;
    };
}

export interface PaymentMethod {
    id: string;
    label: string;
    bank_name: string;
    account_number?: string;
    qr_image_url?: string;
}

export interface PublicProfile {
    id: number;
    name: string;
    username: string;
    email: string;
    account_type: 'personal' | 'business';
    profile_data: ProfileData;
    payment_details: PaymentMethod[];
    has_system_access: boolean;
    is_connected: boolean;
    follows_you?: boolean;
    is_mutual?: boolean;
    followers_count?: number;
    nfc_active: boolean;
    products?: any[];
    team_members?: { name: string; username: string; avatar: string | null }[];
}

export interface NetworkContact {
    id: number;
    name: string;
    username: string;
    account_type: 'personal' | 'business';
    tagline: string | null;
    avatar: string | null;
    location: string | null;
    saved_at: string;
    nfc_active: boolean;
}

export interface LayoutConfig {
    accent_color: string;       // e.g. '#7c3aed'
    bg_style: 'dark' | 'light' | 'gradient';
    font_family: string;        // e.g. 'Outfit', 'Inter', 'Playfair Display'
    hero_layout: 'centered' | 'split' | 'minimal';
    projects_layout: 'grid' | 'masonry' | 'cinematic';
    show_sections: string[];    // e.g. ['hero','projects','skills','timeline','certs']
}

export interface PortfolioTemplate {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    preview_image: string | null;
    layout_config: LayoutConfig;
    is_published: boolean;
    portfolios_count?: number;
}

export interface Portfolio {
    id: number;
    user_id: number;
    template_id: number;
    custom_data: Record<string, any>;
    template?: PortfolioTemplate;
}

export interface Lead {
    id: number;
    business_user_id: number;
    lead_name: string;
    lead_email: string;
    lead_phone?: string;
    message?: string;
}
