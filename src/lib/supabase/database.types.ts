export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type MemberRole = "owner" | "manager" | "editor";
type BusinessStatus = "draft" | "active" | "archived";
type BusinessType = "restaurant" | "cafe" | "bakery" | "other";
type SubscriptionStatus =
  | "pending"
  | "active"
  | "past_due"
  | "canceled"
  | "expired";
type PaymentStatus = "pending" | "completed" | "failed" | "refunded" | "canceled";
type EmailStatus = "queued" | "sent" | "failed";
type DomainStatus = "pending" | "verified" | "active" | "disabled";
type AnalyticsEventName = "menu_view" | "product_view";
type DeviceCategory = "mobile" | "tablet" | "desktop" | "unknown";
type ReferrerSource = "direct" | "search" | "social" | "other";

type Relationship = {
  foreignKeyName: string;
  columns: string[];
  isOneToOne?: boolean;
  referencedRelation: string;
  referencedColumns: string[];
};

/**
 * Matches supabase/migrations. Regenerate from a linked project with:
 * npx supabase gen types typescript --linked > src/lib/supabase/database.types.ts
 */
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          full_name: string;
          is_platform_admin: boolean;
          account_kind: "customer" | "business";
          avatar_path: string | null;
          dashboard_color: string | null;
          dashboard_background: string | null;
          dashboard_font: string | null;
          dashboard_font_size: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          full_name?: string;
          is_platform_admin?: boolean;
          account_kind?: "customer" | "business";
          avatar_path?: string | null;
          dashboard_color?: string | null;
          dashboard_background?: string | null;
          dashboard_font?: string | null;
          dashboard_font_size?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          email?: string | null;
          full_name?: string;
          is_platform_admin?: boolean;
          account_kind?: "customer" | "business";
          avatar_path?: string | null;
          dashboard_color?: string | null;
          dashboard_background?: string | null;
          dashboard_font?: string | null;
          dashboard_font_size?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      businesses: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          name_ar: string | null;
          name_fr: string | null;
          slug: string;
          description: string | null;
          description_ar: string | null;
          description_fr: string | null;
          currency: string;
          status: BusinessStatus;
          is_published: boolean;
          suspended_at: string | null;
          business_type: BusinessType;
          logo_path: string | null;
          cover_path: string | null;
          poster_background_path: string | null;
          poster_size: string;
          phone: string | null;
          whatsapp: string | null;
          address: string | null;
          map_url: string | null;
          opening_hours: Json;
          social_links: Json;
          default_language: string;
          enabled_languages: string[];
          time_zone: string;
          dashboard_color: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          name_ar?: string | null;
          name_fr?: string | null;
          slug: string;
          description?: string | null;
          description_ar?: string | null;
          description_fr?: string | null;
          currency?: string;
          status?: BusinessStatus;
          is_published?: boolean;
          suspended_at?: string | null;
          business_type?: BusinessType;
          logo_path?: string | null;
          cover_path?: string | null;
          poster_background_path?: string | null;
          poster_size?: string;
          phone?: string | null;
          whatsapp?: string | null;
          address?: string | null;
          map_url?: string | null;
          opening_hours?: Json;
          social_links?: Json;
          default_language?: string;
          enabled_languages?: string[];
          time_zone?: string;
          dashboard_color?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          name_ar?: string | null;
          name_fr?: string | null;
          slug?: string;
          description?: string | null;
          description_ar?: string | null;
          description_fr?: string | null;
          currency?: string;
          status?: BusinessStatus;
          is_published?: boolean;
          suspended_at?: string | null;
          business_type?: BusinessType;
          logo_path?: string | null;
          cover_path?: string | null;
          poster_background_path?: string | null;
          poster_size?: string;
          phone?: string | null;
          whatsapp?: string | null;
          address?: string | null;
          map_url?: string | null;
          opening_hours?: Json;
          social_links?: Json;
          default_language?: string;
          enabled_languages?: string[];
          time_zone?: string;
          dashboard_color?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "businesses_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      business_members: {
        Row: {
          id: string;
          business_id: string;
          user_id: string;
          role: MemberRole;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          user_id: string;
          role: MemberRole;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          role?: MemberRole;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "business_members_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "business_members_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      menu_categories: {
        Row: {
          id: string;
          business_id: string;
          name: string;
          name_ar: string | null;
          name_fr: string | null;
          description: string | null;
          description_ar: string | null;
          description_fr: string | null;
          sort_order: number;
          is_active: boolean;
          is_published: boolean;
          icon: string | null;
          image_path: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          name: string;
          name_ar?: string | null;
          name_fr?: string | null;
          description?: string | null;
          description_ar?: string | null;
          description_fr?: string | null;
          sort_order?: number;
          is_active?: boolean;
          is_published?: boolean;
          icon?: string | null;
          image_path?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          name_ar?: string | null;
          name_fr?: string | null;
          description?: string | null;
          description_ar?: string | null;
          description_fr?: string | null;
          sort_order?: number;
          is_active?: boolean;
          is_published?: boolean;
          icon?: string | null;
          image_path?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "menu_categories_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      menu_products: {
        Row: {
          id: string;
          business_id: string;
          category_id: string;
          name: string;
          name_ar: string | null;
          name_fr: string | null;
          description: string | null;
          description_ar: string | null;
          description_fr: string | null;
          price_cents: number;
          discount_percent: number | null;
          compare_at_cents: number | null;
          image_path: string | null;
          sort_order: number;
          is_active: boolean;
          is_published: boolean;
          stock_status: "in_stock" | "out_of_stock";
          is_featured: boolean;
          free_delivery: boolean;
          price_includes_tva: boolean;
          points_earn: number;
          dietary_labels: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          category_id: string;
          name: string;
          name_ar?: string | null;
          name_fr?: string | null;
          description?: string | null;
          description_ar?: string | null;
          description_fr?: string | null;
          price_cents: number;
          discount_percent?: number | null;
          compare_at_cents?: number | null;
          image_path?: string | null;
          sort_order?: number;
          is_active?: boolean;
          is_published?: boolean;
          stock_status?: "in_stock" | "out_of_stock";
          is_featured?: boolean;
          free_delivery?: boolean;
          price_includes_tva?: boolean;
          points_earn?: number;
          dietary_labels?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          category_id?: string;
          name?: string;
          name_ar?: string | null;
          name_fr?: string | null;
          description?: string | null;
          description_ar?: string | null;
          description_fr?: string | null;
          price_cents?: number;
          discount_percent?: number | null;
          compare_at_cents?: number | null;
          image_path?: string | null;
          sort_order?: number;
          is_active?: boolean;
          is_published?: boolean;
          stock_status?: "in_stock" | "out_of_stock";
          is_featured?: boolean;
          free_delivery?: boolean;
          price_includes_tva?: boolean;
          points_earn?: number;
          dietary_labels?: string[];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "menu_products_category_business_fkey";
            columns: ["category_id", "business_id"];
            isOneToOne: false;
            referencedRelation: "menu_categories";
            referencedColumns: ["id", "business_id"];
          },
        ];
      };
      product_variants: {
        Row: {
          id: string;
          business_id: string;
          product_id: string;
          name: string;
          name_ar: string | null;
          name_fr: string | null;
          price_cents: number;
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          product_id: string;
          name: string;
          name_ar?: string | null;
          name_fr?: string | null;
          price_cents: number;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          name_ar?: string | null;
          name_fr?: string | null;
          price_cents?: number;
          sort_order?: number;
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_variants_product_business_fkey";
            columns: ["product_id", "business_id"];
            isOneToOne: false;
            referencedRelation: "menu_products";
            referencedColumns: ["id", "business_id"];
          },
        ];
      };
      product_addons: {
        Row: {
          id: string;
          business_id: string;
          product_id: string;
          name: string;
          name_ar: string | null;
          name_fr: string | null;
          price_cents: number;
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          product_id: string;
          name: string;
          name_ar?: string | null;
          name_fr?: string | null;
          price_cents: number;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          name_ar?: string | null;
          name_fr?: string | null;
          price_cents?: number;
          sort_order?: number;
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_addons_product_business_fkey";
            columns: ["product_id", "business_id"];
            isOneToOne: false;
            referencedRelation: "menu_products";
            referencedColumns: ["id", "business_id"];
          },
        ];
      };
      product_images: {
        Row: {
          id: string;
          business_id: string;
          product_id: string;
          image_path: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          product_id: string;
          image_path: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          image_path?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "product_images_product_business_fkey";
            columns: ["product_id", "business_id"];
            isOneToOne: false;
            referencedRelation: "menu_products";
            referencedColumns: ["id", "business_id"];
          },
        ];
      };
      business_theme_settings: {
        Row: {
          business_id: string;
          primary_color: string;
          accent_color: string;
          background_color: string;
          text_color: string;
          font_family: string;
          font_choice: string;
          type_scale: string;
          card_layout: string;
          image_ratio: string;
          radius_px: number;
          spacing_step: string;
          nav_style: string;
          featured_style: string;
          menu_theme: string;
          logo_path: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          business_id: string;
          primary_color?: string;
          accent_color?: string;
          background_color?: string;
          text_color?: string;
          font_family?: string;
          font_choice?: string;
          type_scale?: string;
          card_layout?: string;
          image_ratio?: string;
          radius_px?: number;
          spacing_step?: string;
          nav_style?: string;
          featured_style?: string;
          menu_theme?: string;
          logo_path?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          primary_color?: string;
          accent_color?: string;
          background_color?: string;
          text_color?: string;
          font_family?: string;
          font_choice?: string;
          type_scale?: string;
          card_layout?: string;
          image_ratio?: string;
          radius_px?: number;
          spacing_step?: string;
          nav_style?: string;
          featured_style?: string;
          menu_theme?: string;
          logo_path?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "business_theme_settings_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: true;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      subscription_plans: {
        Row: {
          id: string;
          code: string;
          name: string;
          description: string | null;
          amount_cents: number;
          currency: string;
          billing_interval: "month";
          is_active: boolean;
          max_businesses: number;
          max_products: number;
          max_categories: number;
          max_themes: number;
          allowed_themes: string[];
          analytics_retention_days: number;
          custom_domains: boolean;
          max_menu_views: number | null;
          max_employees: number | null;
          max_team_roles: number | null;
          max_tables: number | null;
          max_banner_ads: number | null;
          max_intro_ads: number | null;
          max_coupons: number | null;
          max_fixed_expenses: number | null;
          max_invoices: number | null;
          max_monthly_orders: number | null;
          max_monthly_reservations: number | null;
          feature_ordering: boolean;
          feature_pos: boolean;
          feature_reservations: boolean;
          feature_tables: boolean;
          feature_coupons: boolean;
          feature_loyalty: boolean;
          feature_ads: boolean;
          feature_reviews: boolean;
          feature_tax: boolean;
          feature_hr: boolean;
          feature_expenses: boolean;
          feature_profit: boolean;
          feature_team: boolean;
          feature_analytics: boolean;
          feature_qr: boolean;
          feature_bilingual: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          name: string;
          description?: string | null;
          amount_cents: number;
          currency: string;
          billing_interval?: "month";
          is_active?: boolean;
          max_businesses?: number;
          max_products?: number;
          max_categories?: number;
          max_themes?: number;
          allowed_themes?: string[];
          analytics_retention_days?: number;
          custom_domains?: boolean;
          max_menu_views?: number | null;
          max_employees?: number | null;
          max_team_roles?: number | null;
          max_tables?: number | null;
          max_banner_ads?: number | null;
          max_intro_ads?: number | null;
          max_coupons?: number | null;
          max_fixed_expenses?: number | null;
          max_invoices?: number | null;
          max_monthly_orders?: number | null;
          max_monthly_reservations?: number | null;
          feature_ordering?: boolean;
          feature_pos?: boolean;
          feature_reservations?: boolean;
          feature_tables?: boolean;
          feature_coupons?: boolean;
          feature_loyalty?: boolean;
          feature_ads?: boolean;
          feature_reviews?: boolean;
          feature_tax?: boolean;
          feature_hr?: boolean;
          feature_expenses?: boolean;
          feature_profit?: boolean;
          feature_team?: boolean;
          feature_analytics?: boolean;
          feature_qr?: boolean;
          feature_bilingual?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          description?: string | null;
          amount_cents?: number;
          currency?: string;
          is_active?: boolean;
          max_businesses?: number;
          max_products?: number;
          max_categories?: number;
          max_themes?: number;
          allowed_themes?: string[];
          analytics_retention_days?: number;
          custom_domains?: boolean;
          max_menu_views?: number | null;
          max_employees?: number | null;
          max_team_roles?: number | null;
          max_tables?: number | null;
          max_banner_ads?: number | null;
          max_intro_ads?: number | null;
          max_coupons?: number | null;
          max_fixed_expenses?: number | null;
          max_invoices?: number | null;
          max_monthly_orders?: number | null;
          max_monthly_reservations?: number | null;
          feature_ordering?: boolean;
          feature_pos?: boolean;
          feature_reservations?: boolean;
          feature_tables?: boolean;
          feature_coupons?: boolean;
          feature_loyalty?: boolean;
          feature_ads?: boolean;
          feature_reviews?: boolean;
          feature_tax?: boolean;
          feature_hr?: boolean;
          feature_expenses?: boolean;
          feature_profit?: boolean;
          feature_team?: boolean;
          feature_analytics?: boolean;
          feature_qr?: boolean;
          feature_bilingual?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          id: string;
          business_id: string;
          plan_id: string;
          status: SubscriptionStatus;
          current_period_start: string | null;
          current_period_end: string | null;
          requested_plan_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          plan_id: string;
          status: SubscriptionStatus;
          current_period_start?: string | null;
          current_period_end?: string | null;
          requested_plan_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          plan_id?: string;
          status?: SubscriptionStatus;
          current_period_start?: string | null;
          current_period_end?: string | null;
          requested_plan_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "subscriptions_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "subscriptions_plan_id_fkey";
            columns: ["plan_id"];
            isOneToOne: false;
            referencedRelation: "subscription_plans";
            referencedColumns: ["id"];
          },
        ];
      };
      payments: {
        Row: {
          id: string;
          business_id: string;
          subscription_id: string;
          amount_cents: number;
          currency: string;
          status: PaymentStatus;
          provider: "paypal";
          provider_order_id: string | null;
          provider_capture_id: string | null;
          paid_at: string | null;
          plan_id: string | null;
          granted_period_start: string | null;
          granted_period_end: string | null;
          provider_refund_id: string | null;
          refunded_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          subscription_id: string;
          amount_cents: number;
          currency: string;
          status: PaymentStatus;
          provider?: "paypal";
          provider_order_id?: string | null;
          provider_capture_id?: string | null;
          paid_at?: string | null;
          plan_id?: string | null;
          granted_period_start?: string | null;
          granted_period_end?: string | null;
          provider_refund_id?: string | null;
          refunded_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: PaymentStatus;
          provider_order_id?: string | null;
          provider_capture_id?: string | null;
          paid_at?: string | null;
          plan_id?: string | null;
          granted_period_start?: string | null;
          granted_period_end?: string | null;
          provider_refund_id?: string | null;
          refunded_at?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "payments_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_subscription_id_fkey";
            columns: ["subscription_id"];
            isOneToOne: false;
            referencedRelation: "subscriptions";
            referencedColumns: ["id"];
          },
        ];
      };
      email_logs: {
        Row: {
          id: string;
          business_id: string | null;
          to_email: string;
          template: string;
          status: EmailStatus;
          provider_message_id: string | null;
          error_message: string | null;
          idempotency_key: string | null;
          subscription_id: string | null;
          payment_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id?: string | null;
          to_email: string;
          template: string;
          status: EmailStatus;
          provider_message_id?: string | null;
          error_message?: string | null;
          idempotency_key?: string | null;
          subscription_id?: string | null;
          payment_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: EmailStatus;
          provider_message_id?: string | null;
          error_message?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "email_logs_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      subscription_reminders: {
        Row: {
          id: string;
          subscription_id: string;
          period_end: string;
          reminder_type: "reminder_7" | "reminder_3" | "reminder_1" | "expired";
          status: EmailStatus;
          email_log_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          subscription_id: string;
          period_end: string;
          reminder_type: "reminder_7" | "reminder_3" | "reminder_1" | "expired";
          status: EmailStatus;
          email_log_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: EmailStatus;
          email_log_id?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      custom_domains: {
        Row: {
          id: string;
          business_id: string;
          hostname: string;
          status: DomainStatus;
          verification_token: string;
          verified_at: string | null;
          last_checked_at: string | null;
          status_before_disable: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          hostname: string;
          status?: DomainStatus;
          verification_token?: string;
          verified_at?: string | null;
          last_checked_at?: string | null;
          status_before_disable?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          hostname?: string;
          status?: DomainStatus;
          verification_token?: string;
          verified_at?: string | null;
          last_checked_at?: string | null;
          status_before_disable?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "custom_domains_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      analytics_events: {
        Row: {
          id: string;
          business_id: string;
          menu_product_id: string | null;
          event_name: AnalyticsEventName;
          occurred_at: string;
          visitor_hash: string | null;
          device_category: DeviceCategory;
          referrer_source: ReferrerSource;
          menu_category_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          menu_product_id?: string | null;
          event_name: AnalyticsEventName;
          occurred_at?: string;
          visitor_hash?: string | null;
          device_category?: DeviceCategory;
          referrer_source?: ReferrerSource;
          menu_category_id?: string | null;
          created_at?: string;
        };
        Update: {
          menu_product_id?: string | null;
          occurred_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "analytics_events_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "analytics_events_product_fkey";
            columns: ["menu_product_id"];
            isOneToOne: false;
            referencedRelation: "menu_products";
            referencedColumns: ["id"];
          },
        ];
      };
      platform_admins: {
        Row: {
          user_id: string;
          appointed_at: string;
          note: string | null;
        };
        Insert: {
          user_id: string;
          appointed_at?: string;
          note?: string | null;
        };
        Update: {
          note?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "platform_admins_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      admin_audit_logs: {
        Row: {
          id: string;
          actor_id: string;
          action: string;
          target_table: string;
          target_id: string | null;
          reason: string;
          before_data: Json | null;
          after_data: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor_id: string;
          action: string;
          target_table: string;
          target_id?: string | null;
          reason: string;
          before_data?: Json | null;
          after_data?: Json | null;
          created_at?: string;
        };
        Update: {
          reason?: string;
        };
        Relationships: [
          {
            foreignKeyName: "admin_audit_logs_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      platform_homepage: {
        Row: {
          singleton: boolean;
          content: Json;
          created_at: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          singleton?: boolean;
          content: Json;
          created_at?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          content?: Json;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "platform_homepage_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      business_ordering_settings: {
        Row: {
          business_id: string;
          ordering_enabled: boolean;
          delivery_enabled: boolean;
          dine_in_enabled: boolean;
          reservation_enabled: boolean;
          reservation_max_duration_minutes: number;
          delivery_fee_cents: number;
          free_delivery_min_cents: number | null;
          delivery_eta_minutes: number | null;
          show_ratings: boolean;
          points_enabled: boolean;
          points_earn_mode: "product" | "order_total";
          points_per_currency: number;
          points_earn_per_currency: number;
          tva_enabled: boolean;
          tva_rate_percent: number;
          prices_include_tva: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          business_id: string;
          ordering_enabled?: boolean;
          delivery_enabled?: boolean;
          dine_in_enabled?: boolean;
          reservation_enabled?: boolean;
          reservation_max_duration_minutes?: number;
          delivery_fee_cents?: number;
          free_delivery_min_cents?: number | null;
          delivery_eta_minutes?: number | null;
          show_ratings?: boolean;
          points_enabled?: boolean;
          points_earn_mode?: "product" | "order_total";
          points_per_currency?: number;
          points_earn_per_currency?: number;
          tva_enabled?: boolean;
          tva_rate_percent?: number;
          prices_include_tva?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          ordering_enabled?: boolean;
          delivery_enabled?: boolean;
          dine_in_enabled?: boolean;
          reservation_enabled?: boolean;
          reservation_max_duration_minutes?: number;
          delivery_fee_cents?: number;
          free_delivery_min_cents?: number | null;
          delivery_eta_minutes?: number | null;
          show_ratings?: boolean;
          points_enabled?: boolean;
          points_earn_mode?: "product" | "order_total";
          points_per_currency?: number;
          points_earn_per_currency?: number;
          tva_enabled?: boolean;
          tva_rate_percent?: number;
          prices_include_tva?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "business_ordering_settings_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: true;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      customer_addresses: {
        Row: {
          id: string;
          user_id: string;
          label: string;
          line1: string;
          notes: string | null;
          is_default: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          label: string;
          line1: string;
          notes?: string | null;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          label?: string;
          line1?: string;
          notes?: string | null;
          is_default?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "customer_addresses_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      customer_loyalty_balances: {
        Row: {
          business_id: string;
          user_id: string;
          balance: number;
          updated_at: string;
        };
        Insert: {
          business_id: string;
          user_id: string;
          balance?: number;
          updated_at?: string;
        };
        Update: {
          balance?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "customer_loyalty_balances_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "customer_loyalty_balances_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      business_ads: {
        Row: {
          id: string;
          business_id: string;
          image_path: string;
          link_url: string | null;
          placement: "banner" | "intro";
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          image_path: string;
          link_url?: string | null;
          placement?: "banner" | "intro";
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          image_path?: string;
          link_url?: string | null;
          placement?: "banner" | "intro";
          sort_order?: number;
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "business_ads_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      business_coupons: {
        Row: {
          id: string;
          business_id: string;
          code: string;
          discount_type: "percent" | "fixed";
          discount_value: number;
          min_subtotal_cents: number | null;
          max_discount_cents: number | null;
          starts_at: string | null;
          ends_at: string | null;
          max_redemptions: number | null;
          redemption_count: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          code: string;
          discount_type: "percent" | "fixed";
          discount_value: number;
          min_subtotal_cents?: number | null;
          max_discount_cents?: number | null;
          starts_at?: string | null;
          ends_at?: string | null;
          max_redemptions?: number | null;
          redemption_count?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          code?: string;
          discount_type?: "percent" | "fixed";
          discount_value?: number;
          min_subtotal_cents?: number | null;
          max_discount_cents?: number | null;
          starts_at?: string | null;
          ends_at?: string | null;
          max_redemptions?: number | null;
          redemption_count?: number;
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "business_coupons_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      business_taxes: {
        Row: {
          id: string;
          business_id: string;
          name: string;
          amount_cents: number;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          name: string;
          amount_cents: number;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          amount_cents?: number;
          is_active?: boolean;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "business_taxes_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      restaurant_floor_areas: {
        Row: {
          id: string;
          business_id: string;
          name: string;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          name: string;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "restaurant_floor_areas_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      business_notifications: {
        Row: {
          id: string;
          business_id: string;
          kind: "new_customer" | "new_order" | "new_reservation";
          entity_id: string | null;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          kind: "new_customer" | "new_order" | "new_reservation";
          entity_id?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          kind?: "new_customer" | "new_order" | "new_reservation";
          entity_id?: string | null;
          metadata?: Json;
        };
        Relationships: [
          {
            foreignKeyName: "business_notifications_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      business_notification_reads: {
        Row: {
          notification_id: string;
          user_id: string;
          read_at: string;
        };
        Insert: {
          notification_id: string;
          user_id: string;
          read_at?: string;
        };
        Update: {
          read_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "business_notification_reads_notification_id_fkey";
            columns: ["notification_id"];
            isOneToOne: false;
            referencedRelation: "business_notifications";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "business_notification_reads_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      restaurant_tables: {
        Row: {
          id: string;
          business_id: string;
          area_id: string;
          label: string;
          seats: number;
          shape: "round" | "square" | "rectangle";
          pos_x: number;
          pos_y: number;
          width: number;
          height: number;
          rotation_deg: number;
          is_active: boolean;
          reservation_enabled: boolean;
          notes: string | null;
          sort_order: number;
          group_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          area_id: string;
          label: string;
          seats?: number;
          shape?: "round" | "square" | "rectangle";
          pos_x?: number;
          pos_y?: number;
          width?: number;
          height?: number;
          rotation_deg?: number;
          is_active?: boolean;
          reservation_enabled?: boolean;
          notes?: string | null;
          sort_order?: number;
          group_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          area_id?: string;
          label?: string;
          seats?: number;
          shape?: "round" | "square" | "rectangle";
          pos_x?: number;
          pos_y?: number;
          width?: number;
          height?: number;
          rotation_deg?: number;
          is_active?: boolean;
          reservation_enabled?: boolean;
          notes?: string | null;
          sort_order?: number;
          group_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "restaurant_tables_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "restaurant_tables_area_id_fkey";
            columns: ["area_id"];
            isOneToOne: false;
            referencedRelation: "restaurant_floor_areas";
            referencedColumns: ["id"];
          },
        ];
      };
      restaurant_floor_elements: {
        Row: {
          id: string;
          business_id: string;
          area_id: string;
          element_type:
            | "area"
            | "wall"
            | "plant"
            | "divider"
            | "entrance"
            | "counter"
            | "text"
            | "floor_wood"
            | "floor_tile"
            | "floor_carpet"
            | "floor_marble"
            | "light_pendant"
            | "light_wall"
            | "light_spot"
            | "light_strip";
          label: string | null;
          pos_x: number;
          pos_y: number;
          width: number;
          height: number;
          rotation_deg: number;
          sort_order: number;
          group_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          area_id: string;
          element_type:
            | "area"
            | "wall"
            | "plant"
            | "divider"
            | "entrance"
            | "counter"
            | "text"
            | "floor_wood"
            | "floor_tile"
            | "floor_carpet"
            | "floor_marble"
            | "light_pendant"
            | "light_wall"
            | "light_spot"
            | "light_strip";
          label?: string | null;
          pos_x?: number;
          pos_y?: number;
          width?: number;
          height?: number;
          rotation_deg?: number;
          sort_order?: number;
          group_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          area_id?: string;
          element_type?:
            | "area"
            | "wall"
            | "plant"
            | "divider"
            | "entrance"
            | "counter"
            | "text"
            | "floor_wood"
            | "floor_tile"
            | "floor_carpet"
            | "floor_marble"
            | "light_pendant"
            | "light_wall"
            | "light_spot"
            | "light_strip";
          label?: string | null;
          pos_x?: number;
          pos_y?: number;
          width?: number;
          height?: number;
          rotation_deg?: number;
          sort_order?: number;
          group_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "restaurant_floor_elements_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "restaurant_floor_elements_area_id_fkey";
            columns: ["area_id"];
            isOneToOne: false;
            referencedRelation: "restaurant_floor_areas";
            referencedColumns: ["id"];
          },
        ];
      };
      menu_order_reviews: {
        Row: {
          id: string;
          business_id: string;
          order_id: string;
          customer_user_id: string;
          rating: number;
          body: string | null;
          tags: string[];
          is_anonymous: boolean;
          is_visible: boolean;
          display_name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          order_id: string;
          customer_user_id: string;
          rating: number;
          body?: string | null;
          tags?: string[];
          is_anonymous?: boolean;
          is_visible?: boolean;
          display_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          rating?: number;
          body?: string | null;
          tags?: string[];
          is_anonymous?: boolean;
          is_visible?: boolean;
          display_name?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "menu_order_reviews_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "menu_order_reviews_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: true;
            referencedRelation: "menu_orders";
            referencedColumns: ["id"];
          },
        ];
      };
      menu_order_review_items: {
        Row: {
          id: string;
          review_id: string;
          order_item_id: string | null;
          product_id: string | null;
          product_name: string;
          sentiment: "like" | "dislike";
        };
        Insert: {
          id?: string;
          review_id: string;
          order_item_id?: string | null;
          product_id?: string | null;
          product_name: string;
          sentiment: "like" | "dislike";
        };
        Update: {
          order_item_id?: string | null;
          product_id?: string | null;
          product_name?: string;
          sentiment?: "like" | "dislike";
        };
        Relationships: [
          {
            foreignKeyName: "menu_order_review_items_review_id_fkey";
            columns: ["review_id"];
            isOneToOne: false;
            referencedRelation: "menu_order_reviews";
            referencedColumns: ["id"];
          },
        ];
      };
      menu_orders: {
        Row: {
          id: string;
          business_id: string;
          customer_user_id: string;
          public_code: string;
          fulfillment: "delivery" | "dine_in" | "takeaway";
          status: "pending" | "accepted" | "preparing" | "ready" | "completed" | "cancelled";
          payment_method: "cash";
          order_source: "online" | "pos";
          table_id: string | null;
          table_number: string | null;
          stay_duration_minutes: number | null;
          delivery_address_snapshot: Json | null;
          currency: string;
          subtotal_cents: number;
          delivery_fee_cents: number;
          tva_cents: number;
          tax_cents: number;
          tax_snapshot: Json | null;
          discount_cents: number;
          coupon_code: string | null;
          coupon_id: string | null;
          total_cents: number;
          customer_note: string | null;
          customer_name: string | null;
          customer_email: string | null;
          points_earned: number;
          points_redeemed: number;
          points_discount_cents: number;
          points_awarded: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          customer_user_id: string;
          public_code: string;
          fulfillment: "delivery" | "dine_in" | "takeaway";
          status?: "pending" | "accepted" | "preparing" | "ready" | "completed" | "cancelled";
          payment_method?: "cash";
          order_source?: "online" | "pos";
          table_id?: string | null;
          table_number?: string | null;
          stay_duration_minutes?: number | null;
          delivery_address_snapshot?: Json | null;
          currency: string;
          subtotal_cents: number;
          delivery_fee_cents?: number;
          tva_cents?: number;
          tax_cents?: number;
          tax_snapshot?: Json | null;
          discount_cents?: number;
          coupon_code?: string | null;
          coupon_id?: string | null;
          total_cents: number;
          customer_note?: string | null;
          customer_name?: string | null;
          customer_email?: string | null;
          points_earned?: number;
          points_redeemed?: number;
          points_discount_cents?: number;
          points_awarded?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: "pending" | "accepted" | "preparing" | "ready" | "completed" | "cancelled";
          table_id?: string | null;
          table_number?: string | null;
          stay_duration_minutes?: number | null;
          points_earned?: number;
          points_redeemed?: number;
          points_discount_cents?: number;
          points_awarded?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "menu_orders_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "menu_orders_coupon_id_fkey";
            columns: ["coupon_id"];
            isOneToOne: false;
            referencedRelation: "business_coupons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "menu_orders_table_id_fkey";
            columns: ["table_id"];
            isOneToOne: false;
            referencedRelation: "restaurant_tables";
            referencedColumns: ["id"];
          },
        ];
      };
      menu_reservations: {
        Row: {
          id: string;
          business_id: string;
          customer_user_id: string;
          public_code: string;
          guest_name: string;
          guest_phone: string;
          party_size: number;
          reserved_at: string;
          status: "pending" | "confirmed" | "cancelled" | "completed";
          customer_note: string | null;
          table_id: string | null;
          table_label: string | null;
          duration_minutes: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          customer_user_id: string;
          public_code: string;
          guest_name: string;
          guest_phone: string;
          party_size: number;
          reserved_at: string;
          status?: "pending" | "confirmed" | "cancelled" | "completed";
          customer_note?: string | null;
          table_id?: string | null;
          table_label?: string | null;
          duration_minutes?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          guest_name?: string;
          guest_phone?: string;
          party_size?: number;
          reserved_at?: string;
          status?: "pending" | "confirmed" | "cancelled" | "completed";
          customer_note?: string | null;
          table_id?: string | null;
          table_label?: string | null;
          duration_minutes?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "menu_reservations_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "menu_reservations_customer_user_id_fkey";
            columns: ["customer_user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "menu_reservations_table_id_fkey";
            columns: ["table_id"];
            isOneToOne: false;
            referencedRelation: "restaurant_tables";
            referencedColumns: ["id"];
          },
        ];
      };
      hr_employees: {
        Row: {
          id: string;
          business_id: string;
          employee_code: string | null;
          full_name: string;
          full_name_ar: string | null;
          full_name_fr: string | null;
          phone: string | null;
          email: string | null;
          national_id: string | null;
          job_title: string;
          department: string;
          employment_type: string;
          status: string;
          hire_date: string;
          end_date: string | null;
          salary_cents: number;
          salary_period: string;
          annual_leave_days: number;
          bank_name: string | null;
          bank_account: string | null;
          emergency_name: string | null;
          emergency_phone: string | null;
          address: string | null;
          notes: string | null;
          login_username: string | null;
          auth_user_id: string | null;
          account_created_at: string | null;
          team_role_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          employee_code?: string | null;
          full_name: string;
          full_name_ar?: string | null;
          full_name_fr?: string | null;
          phone?: string | null;
          email?: string | null;
          national_id?: string | null;
          job_title: string;
          department?: string;
          employment_type?: string;
          status?: string;
          hire_date?: string;
          end_date?: string | null;
          salary_cents?: number;
          salary_period?: string;
          annual_leave_days?: number;
          bank_name?: string | null;
          bank_account?: string | null;
          emergency_name?: string | null;
          emergency_phone?: string | null;
          address?: string | null;
          notes?: string | null;
          login_username?: string | null;
          auth_user_id?: string | null;
          account_created_at?: string | null;
          team_role_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          employee_code?: string | null;
          full_name?: string;
          full_name_ar?: string | null;
          full_name_fr?: string | null;
          phone?: string | null;
          email?: string | null;
          national_id?: string | null;
          job_title?: string;
          department?: string;
          employment_type?: string;
          status?: string;
          hire_date?: string;
          end_date?: string | null;
          salary_cents?: number;
          salary_period?: string;
          annual_leave_days?: number;
          bank_name?: string | null;
          bank_account?: string | null;
          emergency_name?: string | null;
          emergency_phone?: string | null;
          address?: string | null;
          notes?: string | null;
          login_username?: string | null;
          auth_user_id?: string | null;
          account_created_at?: string | null;
          team_role_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "hr_employees_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "hr_employees_team_role_id_fkey";
            columns: ["team_role_id"];
            isOneToOne: false;
            referencedRelation: "team_roles";
            referencedColumns: ["id"];
          },
        ];
      };
      team_roles: {
        Row: {
          id: string;
          business_id: string;
          name: string;
          description: string | null;
          icon: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          name: string;
          description?: string | null;
          icon?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          description?: string | null;
          icon?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "team_roles_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      team_role_permissions: {
        Row: {
          role_id: string;
          feature: string;
          action: string;
          created_at: string;
        };
        Insert: {
          role_id: string;
          feature: string;
          action: string;
          created_at?: string;
        };
        Update: {
          feature?: string;
          action?: string;
        };
        Relationships: [
          {
            foreignKeyName: "team_role_permissions_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "team_roles";
            referencedColumns: ["id"];
          },
        ];
      };
      hr_leave_requests: {
        Row: {
          id: string;
          business_id: string;
          employee_id: string;
          leave_type: string;
          start_date: string;
          end_date: string;
          days: number;
          reason: string | null;
          status: string;
          review_note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          employee_id: string;
          leave_type: string;
          start_date: string;
          end_date: string;
          days: number;
          reason?: string | null;
          status?: string;
          review_note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          leave_type?: string;
          start_date?: string;
          end_date?: string;
          days?: number;
          reason?: string | null;
          status?: string;
          review_note?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "hr_leave_requests_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "hr_leave_requests_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "hr_employees";
            referencedColumns: ["id"];
          },
        ];
      };
      hr_attendance: {
        Row: {
          id: string;
          business_id: string;
          employee_id: string;
          work_date: string;
          status: string;
          check_in: string | null;
          check_out: string | null;
          overtime_minutes: number;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          employee_id: string;
          work_date: string;
          status?: string;
          check_in?: string | null;
          check_out?: string | null;
          overtime_minutes?: number;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: string;
          check_in?: string | null;
          check_out?: string | null;
          overtime_minutes?: number;
          notes?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "hr_attendance_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "hr_attendance_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "hr_employees";
            referencedColumns: ["id"];
          },
        ];
      };
      hr_adjustments: {
        Row: {
          id: string;
          business_id: string;
          employee_id: string;
          kind: string;
          amount_cents: number;
          reason: string | null;
          effective_month: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          employee_id: string;
          kind: string;
          amount_cents: number;
          reason?: string | null;
          effective_month: string;
          created_at?: string;
        };
        Update: {
          kind?: string;
          amount_cents?: number;
          reason?: string | null;
          effective_month?: string;
        };
        Relationships: [
          {
            foreignKeyName: "hr_adjustments_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "hr_adjustments_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "hr_employees";
            referencedColumns: ["id"];
          },
        ];
      };
      hr_payslips: {
        Row: {
          id: string;
          business_id: string;
          employee_id: string;
          period_month: string;
          base_salary_cents: number;
          allowances_cents: number;
          bonuses_cents: number;
          overtime_cents: number;
          deductions_cents: number;
          advances_cents: number;
          unpaid_leave_cents: number;
          net_cents: number;
          status: string;
          paid_at: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          employee_id: string;
          period_month: string;
          base_salary_cents: number;
          allowances_cents?: number;
          bonuses_cents?: number;
          overtime_cents?: number;
          deductions_cents?: number;
          advances_cents?: number;
          unpaid_leave_cents?: number;
          net_cents: number;
          status?: string;
          paid_at?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          base_salary_cents?: number;
          allowances_cents?: number;
          bonuses_cents?: number;
          overtime_cents?: number;
          deductions_cents?: number;
          advances_cents?: number;
          unpaid_leave_cents?: number;
          net_cents?: number;
          status?: string;
          paid_at?: string | null;
          notes?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "hr_payslips_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "hr_payslips_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "hr_employees";
            referencedColumns: ["id"];
          },
        ];
      };
      business_fixed_expenses: {
        Row: {
          id: string;
          business_id: string;
          name: string;
          category: string;
          amount_cents: number;
          frequency: string;
          start_date: string;
          end_date: string | null;
          due_day: number | null;
          vendor: string | null;
          notes: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          name: string;
          category?: string;
          amount_cents: number;
          frequency?: string;
          start_date?: string;
          end_date?: string | null;
          due_day?: number | null;
          vendor?: string | null;
          notes?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          category?: string;
          amount_cents?: number;
          frequency?: string;
          start_date?: string;
          end_date?: string | null;
          due_day?: number | null;
          vendor?: string | null;
          notes?: string | null;
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "business_fixed_expenses_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      business_invoices: {
        Row: {
          id: string;
          business_id: string;
          name: string;
          vendor: string | null;
          invoice_number: string | null;
          category: string;
          invoice_date: string;
          due_date: string | null;
          amount_cents: number;
          tax_cents: number;
          paid_amount_cents: number;
          payment_status: string;
          payment_method: string | null;
          notes: string | null;
          image_path: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          name: string;
          vendor?: string | null;
          invoice_number?: string | null;
          category?: string;
          invoice_date?: string;
          due_date?: string | null;
          amount_cents: number;
          tax_cents?: number;
          paid_amount_cents?: number;
          payment_status?: string;
          payment_method?: string | null;
          notes?: string | null;
          image_path?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          vendor?: string | null;
          invoice_number?: string | null;
          category?: string;
          invoice_date?: string;
          due_date?: string | null;
          amount_cents?: number;
          tax_cents?: number;
          paid_amount_cents?: number;
          payment_status?: string;
          payment_method?: string | null;
          notes?: string | null;
          image_path?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "business_invoices_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      menu_order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          name: string;
          name_ar: string | null;
          name_fr: string | null;
          unit_price_cents: number;
          quantity: number;
          options_snapshot: Json;
          sort_order: number;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id?: string | null;
          name: string;
          name_ar?: string | null;
          name_fr?: string | null;
          unit_price_cents: number;
          quantity: number;
          options_snapshot?: Json;
          sort_order?: number;
        };
        Update: {
          name?: string;
          quantity?: number;
        };
        Relationships: [
          {
            foreignKeyName: "menu_order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "menu_orders";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      public_businesses: {
        Row: {
          id: string | null;
          name: string | null;
          name_ar: string | null;
          name_fr: string | null;
          slug: string | null;
          description: string | null;
          description_ar: string | null;
          description_fr: string | null;
          currency: string | null;
          business_type: string | null;
          logo_path: string | null;
          cover_path: string | null;
          phone: string | null;
          address: string | null;
          map_url: string | null;
          opening_hours: Json | null;
          social_links: Json | null;
          default_language: string | null;
          enabled_languages: string[] | null;
          time_zone: string | null;
        };
        Relationships: Relationship[];
      };
    };
    Functions: {
      lookup_business_coupon: {
        Args: {
          target_business_id: string;
          raw_code: string;
          subtotal_cents: number;
        };
        Returns: {
          coupon_id: string;
          code: string;
          discount_cents: number;
        }[];
      };
      redeem_business_coupon: {
        Args: {
          target_coupon_id: string;
        };
        Returns: boolean;
      };
      is_platform_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      admin_save_plan: {
        Args: {
          target_id: string | null;
          target_code: string;
          target_name: string;
          target_description: string;
          target_amount: number;
          target_currency: string;
          target_active: boolean;
          target_businesses: number;
          target_products: number;
          target_categories: number;
          target_themes: number;
          target_retention: number;
          target_domains: boolean;
          target_reason: string;
          target_limits: Json;
        };
        Returns: string;
      };
      admin_set_plan_themes: {
        Args: {
          target_id: string;
          target_themes: string[];
          target_reason: string;
        };
        Returns: undefined;
      };
      admin_delete_plan: {
        Args: {
          target_id: string;
          target_reason: string;
        };
        Returns: undefined;
      };
      business_category_limit: {
        Args: {
          target_business_id: string;
        };
        Returns: number;
      };
      admin_adjust_subscription: {
        Args: {
          target_id: string;
          target_operation: string;
          target_reason: string;
        };
        Returns: undefined;
      };
      admin_grant_plan: {
        Args: {
          target_business: string;
          target_plan: string;
          target_reason: string;
        };
        Returns: undefined;
      };
      admin_set_business_suspension: {
        Args: {
          target_id: string;
          target_suspended: boolean;
          target_reason: string;
        };
        Returns: undefined;
      };
      admin_note_refund: {
        Args: {
          target_payment: string;
          target_reason: string;
        };
        Returns: undefined;
      };
      business_role: {
        Args: { target_business_id: string };
        Returns: string;
      };
      is_business_member: {
        Args: { target_business_id: string };
        Returns: boolean;
      };
      has_business_role: {
        Args: { target_business_id: string; allowed_roles: string[] };
        Returns: boolean;
      };
      business_is_public: {
        Args: { target_business_id: string };
        Returns: boolean;
      };
      category_is_public: {
        Args: { target_category_id: string };
        Returns: boolean;
      };
      product_is_public: {
        Args: { target_product_id: string };
        Returns: boolean;
      };
      published_menu_slug: {
        Args: { target_slug: string };
        Returns: string;
      };
      adjust_loyalty_balance: {
        Args: {
          target_business_id: string;
          target_user_id: string;
          delta_points: number;
        };
        Returns: number;
      };
      award_order_loyalty_points: {
        Args: { target_order_id: string };
        Returns: boolean;
      };
      get_loyalty_balance: {
        Args: { target_business_id: string; target_user_id?: string };
        Returns: number;
      };
      refund_order_loyalty_points: {
        Args: { target_order_id: string };
        Returns: boolean;
      };
      entitled_menu_theme: {
        Args: { target_business_id: string; stored_theme: string };
        Returns: string;
      };
      business_product_limit: {
        Args: { target_business_id: string };
        Returns: number;
      };
      owner_business_capacity: {
        Args: { target_owner: string };
        Returns: number;
      };
      account_subscription: {
        Args: { target_business_id: string };
        Returns: {
          subscription_id: string;
          business_id: string;
          plan_id: string;
          status: string;
          current_period_start: string | null;
          current_period_end: string | null;
          requested_plan_id: string | null;
        }[];
      };
      theme_is_allowed: {
        Args: { target_business_id: string; theme: string };
        Returns: boolean;
      };
      custom_domains_allowed: {
        Args: { target_business_id: string };
        Returns: boolean;
      };
      analytics_visible_from: {
        Args: { target_business_id: string };
        Returns: string;
      };
      record_public_analytics: {
        Args: {
          target_slug: string;
          target_event: string;
          target_product_id: string | null;
          target_device: string;
          target_referrer: string;
          target_visitor_hash: string;
        };
        Returns: boolean;
      };
      business_analytics_summary: {
        Args: {
          target_business_id: string;
          range_start: string;
          range_end: string;
        };
        Returns: Json;
      };
      business_overview_stats: {
        Args: {
          target_business_id: string;
          day_start: string;
          day_end: string;
          include_orders: boolean;
          include_customers: boolean;
          include_reservations: boolean;
          include_reviews: boolean;
          include_employees: boolean;
          include_coupons: boolean;
        };
        Returns: Json;
      };
      business_card_stats: {
        Args: { target_business_ids: string[] };
        Returns: {
          business_id: string;
          users: number;
          scans: number;
          categories: number;
          products: number;
        }[];
      };
      register_platform_host: {
        Args: { target_hostname: string };
        Returns: undefined;
      };
      submit_custom_domain: {
        Args: { target_business_id: string; target_hostname: string };
        Returns: string;
      };
      begin_domain_check: {
        Args: { target_id: string };
        Returns: Json;
      };
      confirm_custom_domain: {
        Args: { target_id: string; observed_token: string };
        Returns: string;
      };
      activate_custom_domain: {
        Args: { target_id: string };
        Returns: undefined;
      };
      active_menu_host: {
        Args: { target_host: string };
        Returns: string;
      };
      sync_business_domains: {
        Args: { target_business_id: string };
        Returns: undefined;
      };
      maintain_public_analytics: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      complete_paypal_payment: {
        Args: {
          target_payment_id: string;
          order_id: string;
          capture_id: string;
          captured_amount_cents: number;
          captured_currency: string;
        };
        Returns: string;
      };
      refund_paypal_payment: {
        Args: { target_payment_id: string; refund_id: string };
        Returns: string;
      };
      record_paypal_event: {
        Args: { event_id: string; event_type: string; target_payment: string };
        Returns: boolean;
      };
      claim_email_delivery: {
        Args: {
          target_key: string;
          target_email: string;
          target_template: string;
          target_business: string | null;
          target_subscription: string | null;
          target_payment: string | null;
        };
        Returns: string;
      };
      finish_email_delivery: {
        Args: {
          target_id: string;
          target_status: string;
          target_provider_id: string;
          target_error: string;
        };
        Returns: undefined;
      };
      claim_subscription_reminder: {
        Args: {
          target_subscription: string;
          target_period_end: string;
          target_type: string;
        };
        Returns: string;
      };
      finish_subscription_reminder: {
        Args: {
          target_id: string;
          target_status: string;
          target_log: string | null;
        };
        Returns: undefined;
      };
      expire_due_subscriptions: {
        Args: Record<string, never>;
        Returns: number;
      };
      published_business: {
        Args: { target_slug: string };
        Returns: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          currency: string;
          business_type: string;
          logo_path: string | null;
          cover_path: string | null;
          phone: string | null;
          address: string | null;
          map_url: string | null;
          opening_hours: Json;
          social_links: Json;
          default_language: string;
          time_zone: string;
          name_ar: string | null;
          description_ar: string | null;
          name_fr: string | null;
          description_fr: string | null;
          enabled_languages: string[] | null;
        }[];
      };
      published_ordering_settings: {
        Args: { target_business_id: string };
        Returns: {
          ordering_enabled: boolean;
          delivery_enabled: boolean;
          dine_in_enabled: boolean;
          reservation_enabled: boolean;
          reservation_max_duration_minutes: number;
          delivery_fee_cents: number;
          free_delivery_min_cents: number | null;
          delivery_eta_minutes: number | null;
          show_ratings: boolean;
          points_enabled: boolean;
          points_earn_mode: string;
          points_per_currency: number;
          points_earn_per_currency: number;
          tva_enabled: boolean;
          tva_rate_percent: number;
          prices_include_tva: boolean;
        }[];
      };
      published_business_taxes: {
        Args: { target_business_id: string };
        Returns: {
          id: string;
          name: string;
          amount_cents: number;
        }[];
      };
      published_business_rating_summary: {
        Args: { target_business_id: string };
        Returns: {
          show_ratings: boolean;
          average_rating: number | null;
          review_count: number;
        }[];
      };
      published_business_reviews: {
        Args: {
          target_business_id: string;
          result_limit?: number;
          result_offset?: number;
        };
        Returns: {
          id: string;
          rating: number;
          body: string | null;
          tags: string[];
          is_anonymous: boolean;
          display_name: string | null;
          created_at: string;
          liked_items: string[];
        }[];
      };
      published_best_sellers: {
        Args: { target_business_id: string };
        Returns: {
          product_id: string;
          sold_quantity: number;
          rank: number;
        }[];
      };
      published_reservation_tables: {
        Args: { target_business_id: string };
        Returns: {
          id: string;
          label: string;
          seats: number;
          shape: string;
          pos_x: number;
          pos_y: number;
          width: number;
          height: number;
          rotation_deg: number;
          reservation_enabled: boolean;
          area_id: string;
          area_name: string;
          area_sort_order: number;
        }[];
      };
      published_ordering_tables: {
        Args: { target_business_id: string };
        Returns: {
          id: string;
          label: string;
          seats: number;
          area_id: string;
          area_name: string;
          area_sort_order: number;
          occupied: boolean;
        }[];
      };
      published_reservation_floor_elements: {
        Args: { target_business_id: string };
        Returns: {
          id: string;
          element_type: string;
          label: string | null;
          pos_x: number;
          pos_y: number;
          width: number;
          height: number;
          rotation_deg: number;
          sort_order: number;
          area_id: string;
        }[];
      };
      published_reservation_areas: {
        Args: { target_business_id: string };
        Returns: {
          id: string;
          name: string;
          sort_order: number;
        }[];
      };
      reserved_table_ids_at: {
        Args: {
          target_business_id: string;
          target_reserved_at: string;
          target_duration_minutes?: number;
        };
        Returns: {
          table_id: string;
        }[];
      };
      reservation_table_ready: {
        Args: {
          target_table_id: string;
          target_business_id: string;
          target_party_size: number;
          target_reserved_at: string;
          target_duration_minutes?: number;
        };
        Returns: {
          ok: boolean;
          table_label: string | null;
        }[];
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
