/**
 * Generiert aus dem lokalen Stufe-2-Schema, ergänzt um organization_documents (Stufe 3).
 * Neu erzeugen nach Schema-Änderung:
 *   npx supabase gen types typescript --local --schema public > src/types/database.ts
 * oder ohne lokales Supabase-Projekt:
 *   npx supabase gen types typescript --linked --schema public > src/types/database.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      ad_campaigns: {
        Row: {
          id: string
          organization_id: string | null
          name: string
          status: string
          targeting_params: Json
          impressions: number
          clicks: number
          starts_at: string | null
          ends_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id?: string | null
          name: string
          status?: string
          targeting_params?: Json
          impressions?: number
          clicks?: number
          starts_at?: string | null
          ends_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string | null
          name?: string
          status?: string
          targeting_params?: Json
          impressions?: number
          clicks?: number
          starts_at?: string | null
          ends_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      appointments: {
        Row: {
          id: string
          organization_id: string
          lead_id: string | null
          vehicle_id: string | null
          location_id: string | null
          user_id: string | null
          starts_at: string
          ends_at: string | null
          status: string
          kind: string
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          lead_id?: string | null
          vehicle_id?: string | null
          location_id?: string | null
          user_id?: string | null
          starts_at: string
          ends_at?: string | null
          status?: string
          kind?: string
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          lead_id?: string | null
          vehicle_id?: string | null
          location_id?: string | null
          user_id?: string | null
          starts_at?: string
          ends_at?: string | null
          status?: string
          kind?: string
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          id: string
          actor_user_id: string | null
          organization_id: string | null
          action: string
          entity_type: string
          entity_id: string | null
          payload: Json
          created_at: string
        }
        Insert: {
          id?: string
          actor_user_id?: string | null
          organization_id?: string | null
          action: string
          entity_type: string
          entity_id?: string | null
          payload?: Json
          created_at?: string
        }
        Update: {
          id?: string
          actor_user_id?: string | null
          organization_id?: string | null
          action?: string
          entity_type?: string
          entity_id?: string | null
          payload?: Json
          created_at?: string
        }
        Relationships: []
      }
      caravan_specs: {
        Row: {
          vehicle_id: string
          caravan_type: string | null
          axles: number | null
          body_length_cm: number | null
          total_length_cm: number | null
          awning_length_cm: number | null
          nose_weight_kg: number | null
          tempo_100: boolean
          anti_sway: boolean
          atc_control: boolean
          mover_type: string | null
          grp_roof: boolean
          grp_walls: boolean
          included_awning: boolean
          has_round_seating: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          vehicle_id: string
          caravan_type?: string | null
          axles?: number | null
          body_length_cm?: number | null
          total_length_cm?: number | null
          awning_length_cm?: number | null
          nose_weight_kg?: number | null
          tempo_100?: boolean
          anti_sway?: boolean
          atc_control?: boolean
          mover_type?: string | null
          grp_roof?: boolean
          grp_walls?: boolean
          included_awning?: boolean
          has_round_seating?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          vehicle_id?: string
          caravan_type?: string | null
          axles?: number | null
          body_length_cm?: number | null
          total_length_cm?: number | null
          awning_length_cm?: number | null
          nose_weight_kg?: number | null
          tempo_100?: boolean
          anti_sway?: boolean
          atc_control?: boolean
          mover_type?: string | null
          grp_roof?: boolean
          grp_walls?: boolean
          included_awning?: boolean
          has_round_seating?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_pages: {
        Row: {
          id: string
          slug: string
          title: string
          body: string | null
          status: string
          published_at: string | null
          author_name: string | null
          reviewed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          title: string
          body?: string | null
          status?: string
          published_at?: string | null
          author_name?: string | null
          reviewed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          title?: string
          body?: string | null
          status?: string
          published_at?: string | null
          author_name?: string | null
          reviewed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      consent_logs: {
        Row: {
          id: string
          purpose: string
          granted: boolean
          source: string
          email: string | null
          payload: Json
          created_at: string
        }
        Insert: {
          id?: string
          purpose: string
          granted: boolean
          source: string
          email?: string | null
          payload?: Json
          created_at?: string
        }
        Update: {
          id?: string
          purpose?: string
          granted?: boolean
          source?: string
          email?: string | null
          payload?: Json
          created_at?: string
        }
        Relationships: []
      }
      conversations: {
        Row: {
          id: string
          organization_id: string
          vehicle_id: string | null
          lead_id: string | null
          buyer_user_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          vehicle_id?: string | null
          lead_id?: string | null
          buyer_user_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          vehicle_id?: string | null
          lead_id?: string | null
          buyer_user_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      dac7_records: {
        Row: {
          id: string
          organization_id: string | null
          user_id: string | null
          reporting_year: number
          payload: Json
          submitted_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id?: string | null
          user_id?: string | null
          reporting_year: number
          payload?: Json
          submitted_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string | null
          user_id?: string | null
          reporting_year?: number
          payload?: Json
          submitted_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      dealer_api_keys: {
        Row: {
          id: string
          organization_id: string
          name: string
          key_hash: string
          last_used_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          key_hash: string
          last_used_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          key_hash?: string
          last_used_at?: string | null
          created_at?: string
        }
        Relationships: []
      }
      disputes: {
        Row: {
          id: string
          organization_id: string | null
          invoice_id: string | null
          stripe_dispute_id: string | null
          status: string
          reason: string | null
          fee_cents: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id?: string | null
          invoice_id?: string | null
          stripe_dispute_id?: string | null
          status?: string
          reason?: string | null
          fee_cents?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string | null
          invoice_id?: string | null
          stripe_dispute_id?: string | null
          status?: string
          reason?: string | null
          fee_cents?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      impersonation_sessions: {
        Row: {
          id: string
          admin_user_id: string
          organization_id: string
          ticket_reason: string
          expires_at: string
          ended_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          admin_user_id: string
          organization_id: string
          ticket_reason: string
          expires_at: string
          ended_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          admin_user_id?: string
          organization_id?: string
          ticket_reason?: string
          expires_at?: string
          ended_at?: string | null
          created_at?: string
        }
        Relationships: []
      }
      promo_codes: {
        Row: {
          id: string
          code: string
          percent_off: number | null
          amount_off_cents: number | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          code: string
          percent_off?: number | null
          amount_off_cents?: number | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          code?: string
          percent_off?: number | null
          amount_off_cents?: number | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      vat_rates: {
        Row: {
          country_code: string
          rate_bps: number
          label: string
          updated_at: string
        }
        Insert: {
          country_code: string
          rate_bps: number
          label: string
          updated_at?: string
        }
        Update: {
          country_code?: string
          rate_bps?: number
          label?: string
          updated_at?: string
        }
        Relationships: []
      }
      dms_feeds: {
        Row: {
          id: string
          organization_id: string
          provider: string
          endpoint_url: string | null
          is_active: boolean
          last_sync_at: string | null
          sync_mode: string
          sftp_host: string | null
          sftp_username: string | null
          sftp_path: string | null
          webhook_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          provider: string
          endpoint_url?: string | null
          is_active?: boolean
          last_sync_at?: string | null
          sync_mode?: string
          sftp_host?: string | null
          sftp_username?: string | null
          sftp_path?: string | null
          webhook_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          provider?: string
          endpoint_url?: string | null
          is_active?: boolean
          last_sync_at?: string | null
          sync_mode?: string
          sftp_host?: string | null
          sftp_username?: string | null
          sftp_path?: string | null
          webhook_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      dms_import_logs: {
        Row: {
          id: string
          organization_id: string
          feed_id: string | null
          status: string
          imported_count: number
          error_count: number
          details: Json
          started_at: string
          finished_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          feed_id: string | null
          status: string
          imported_count?: number
          error_count?: number
          details?: Json
          started_at?: string
          finished_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          feed_id?: string | null
          status?: string
          imported_count?: number
          error_count?: number
          details?: Json
          started_at?: string
          finished_at?: string | null
          created_at?: string
        }
        Relationships: []
      }
      dsa_tickets: {
        Row: {
          id: string
          reporter_user_id: string | null
          organization_id: string | null
          vehicle_id: string | null
          article: string
          is_trusted_flagger: boolean
          deadline_at: string | null
          human_reviewer_id: string | null
          decision_reason: string | null
          status: string
          payload: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          reporter_user_id?: string | null
          organization_id?: string | null
          vehicle_id?: string | null
          article: string
          is_trusted_flagger?: boolean
          deadline_at?: string | null
          human_reviewer_id?: string | null
          decision_reason?: string | null
          status?: string
          payload?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          reporter_user_id?: string | null
          organization_id?: string | null
          vehicle_id?: string | null
          article?: string
          is_trusted_flagger?: boolean
          deadline_at?: string | null
          human_reviewer_id?: string | null
          decision_reason?: string | null
          status?: string
          payload?: Json
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      e_invoices: {
        Row: {
          id: string
          organization_id: string
          invoice_id: string
          status: Database["public"]["Enums"]["einvoice_status"]
          format: string
          xml_r2_private_key: string | null
          pdf_r2_private_key: string | null
          validator_status: string | null
          gobd_locked_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          invoice_id: string
          status?: Database["public"]["Enums"]["einvoice_status"]
          format: string
          xml_r2_private_key?: string | null
          pdf_r2_private_key?: string | null
          validator_status?: string | null
          gobd_locked_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          invoice_id?: string
          status?: Database["public"]["Enums"]["einvoice_status"]
          format?: string
          xml_r2_private_key?: string | null
          pdf_r2_private_key?: string | null
          validator_status?: string | null
          gobd_locked_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_logs: {
        Row: {
          id: string
          organization_id: string | null
          user_id: string | null
          template_key: string
          recipient: string
          status: string
          provider_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          organization_id?: string | null
          user_id?: string | null
          template_key: string
          recipient: string
          status?: string
          provider_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          organization_id?: string | null
          user_id?: string | null
          template_key?: string
          recipient?: string
          status?: string
          provider_id?: string | null
          created_at?: string
        }
        Relationships: []
      }
      feedback_messages: {
        Row: {
          id: string
          path: string
          message: string
          email: string | null
          created_at: string
        }
        Insert: {
          id?: string
          path: string
          message: string
          email?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          path?: string
          message?: string
          email?: string | null
          created_at?: string
        }
        Relationships: []
      }
      feature_flags: {
        Row: {
          id: string
          key: string
          enabled: boolean
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          key: string
          enabled?: boolean
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          key?: string
          enabled?: boolean
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      features: {
        Row: {
          id: string
          code: string
          group_key: string
          label_de: string
          applies_to: string[]
          synonyms: string[]
          dms_mapping: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          code: string
          group_key: string
          label_de: string
          applies_to?: string[]
          synonyms?: string[]
          dms_mapping?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          code?: string
          group_key?: string
          label_de?: string
          applies_to?: string[]
          synonyms?: string[]
          dms_mapping?: Json
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      financing_scenarios: {
        Row: {
          id: string
          user_id: string
          name: string
          vehicle_id: string | null
          price_cents: number | null
          down_payment_cents: number | null
          term_months: number | null
          annual_rate_bps: number | null
          monthly_rate_cents: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          vehicle_id?: string | null
          price_cents?: number | null
          down_payment_cents?: number | null
          term_months?: number | null
          annual_rate_bps?: number | null
          monthly_rate_cents?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          vehicle_id?: string | null
          price_cents?: number | null
          down_payment_cents?: number | null
          term_months?: number | null
          annual_rate_bps?: number | null
          monthly_rate_cents?: number | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      gdpr_requests: {
        Row: {
          id: string
          user_id: string
          request_type: string
          status: string
          payload: Json
          completed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          request_type: string
          status?: string
          payload?: Json
          completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          request_type?: string
          status?: string
          payload?: Json
          completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      invoices: {
        Row: {
          id: string
          organization_id: string
          subscription_id: string | null
          stripe_invoice_id: string | null
          amount_cents: number
          currency: string
          status: string
          issued_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          subscription_id?: string | null
          stripe_invoice_id?: string | null
          amount_cents: number
          currency?: string
          status?: string
          issued_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          subscription_id?: string | null
          stripe_invoice_id?: string | null
          amount_cents?: number
          currency?: string
          status?: string
          issued_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          id: string
          vehicle_id: string | null
          organization_id: string
          user_id: string | null
          assigned_to: string | null
          stage: Database["public"]["Enums"]["lead_stage"]
          channel: string | null
          first_reply_at: string | null
          payload: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          vehicle_id?: string | null
          organization_id: string
          user_id?: string | null
          assigned_to?: string | null
          stage?: Database["public"]["Enums"]["lead_stage"]
          channel?: string | null
          first_reply_at?: string | null
          payload?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          vehicle_id?: string | null
          organization_id?: string
          user_id?: string | null
          assigned_to?: string | null
          stage?: Database["public"]["Enums"]["lead_stage"]
          channel?: string | null
          first_reply_at?: string | null
          payload?: Json
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      listing_events: {
        Row: {
          id: string
          organization_id: string
          vehicle_id: string | null
          event_type: string
          created_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          vehicle_id?: string | null
          event_type: string
          created_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          vehicle_id?: string | null
          event_type?: string
          created_at?: string
        }
        Relationships: []
      }
      gva_validation_reports: {
        Row: {
          id: string
          organization_id: string | null
          vehicle_id: string | null
          vehicle_slug: string | null
          issues: Json
          checked_at: string
          created_at: string
        }
        Insert: {
          id?: string
          organization_id?: string | null
          vehicle_id?: string | null
          vehicle_slug?: string | null
          issues?: Json
          checked_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          organization_id?: string | null
          vehicle_id?: string | null
          vehicle_slug?: string | null
          issues?: Json
          checked_at?: string
          created_at?: string
        }
        Relationships: []
      }
      locations: {
        Row: {
          id: string
          organization_id: string
          name: string
          store_code: string
          street: string | null
          postal_code: string | null
          city: string
          state: string | null
          country: string
          geo_point: unknown | null
          sales_hours: Json
          workshop_hours: Json
          services: string[]
          phone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          store_code: string
          street?: string | null
          postal_code?: string | null
          city: string
          state?: string | null
          country?: string
          geo_point?: unknown | null
          sales_hours?: Json
          workshop_hours?: Json
          services?: string[]
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          store_code?: string
          street?: string | null
          postal_code?: string | null
          city?: string
          state?: string | null
          country?: string
          geo_point?: unknown | null
          sales_hours?: Json
          workshop_hours?: Json
          services?: string[]
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      makes_models: {
        Row: {
          id: string
          category: Database["public"]["Enums"]["vehicle_category"]
          make: string
          series: string | null
          model: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          category: Database["public"]["Enums"]["vehicle_category"]
          make: string
          series?: string | null
          model: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          category?: Database["public"]["Enums"]["vehicle_category"]
          make?: string
          series?: string | null
          model?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          sender_user_id: string | null
          body: string | null
          r2_attachment_key: string | null
          read_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          conversation_id: string
          sender_user_id?: string | null
          body?: string | null
          r2_attachment_key?: string | null
          read_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          conversation_id?: string
          sender_user_id?: string | null
          body?: string | null
          r2_attachment_key?: string | null
          read_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      moderation_reports: {
        Row: {
          id: string
          reporter_user_id: string | null
          organization_id: string | null
          vehicle_id: string | null
          reason: string
          details: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          reporter_user_id?: string | null
          organization_id?: string | null
          vehicle_id?: string | null
          reason: string
          details?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          reporter_user_id?: string | null
          organization_id?: string | null
          vehicle_id?: string | null
          reason?: string
          details?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      motorhome_specs: {
        Row: {
          vehicle_id: string
          body_type: string | null
          chassis_brand: string | null
          engine_power_kw: number | null
          engine_displacement_ccm: number | null
          fuel_type: string | null
          drivetrain: string | null
          transmission: string | null
          timing_drive: string | null
          mileage_km: number | null
          emission_class: string | null
          env_badge: string | null
          fuel_tank_l: number | null
          belt_seats: number | null
          isofix_count: number | null
          tow_capacity_braked_kg: number | null
          tow_capacity_unbraked_kg: number | null
          wltp_consumption: number | null
          wltp_co2_g_km: number | null
          wltp_co2_class: string | null
          wltp_power_kwh: number | null
          wltp_electric_range_km: number | null
          gsr2_flags: Json
          garage_door_height_cm: number | null
          garage_load_kg: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          vehicle_id: string
          body_type?: string | null
          chassis_brand?: string | null
          engine_power_kw?: number | null
          engine_displacement_ccm?: number | null
          fuel_type?: string | null
          drivetrain?: string | null
          transmission?: string | null
          timing_drive?: string | null
          mileage_km?: number | null
          emission_class?: string | null
          env_badge?: string | null
          fuel_tank_l?: number | null
          belt_seats?: number | null
          isofix_count?: number | null
          tow_capacity_braked_kg?: number | null
          tow_capacity_unbraked_kg?: number | null
          wltp_consumption?: number | null
          wltp_co2_g_km?: number | null
          wltp_co2_class?: string | null
          wltp_power_kwh?: number | null
          wltp_electric_range_km?: number | null
          gsr2_flags?: Json
          garage_door_height_cm?: number | null
          garage_load_kg?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          vehicle_id?: string
          body_type?: string | null
          chassis_brand?: string | null
          engine_power_kw?: number | null
          engine_displacement_ccm?: number | null
          fuel_type?: string | null
          drivetrain?: string | null
          transmission?: string | null
          timing_drive?: string | null
          mileage_km?: number | null
          emission_class?: string | null
          env_badge?: string | null
          fuel_tank_l?: number | null
          belt_seats?: number | null
          isofix_count?: number | null
          tow_capacity_braked_kg?: number | null
          tow_capacity_unbraked_kg?: number | null
          wltp_consumption?: number | null
          wltp_co2_g_km?: number | null
          wltp_co2_class?: string | null
          wltp_power_kwh?: number | null
          wltp_electric_range_km?: number | null
          gsr2_flags?: Json
          garage_door_height_cm?: number | null
          garage_load_kg?: number | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      newsletter_subscriptions: {
        Row: {
          id: string
          email: string
          status: string
          confirm_token: string
          consent_text: string
          consented_at: string
          confirmed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          status?: string
          confirm_token: string
          consent_text: string
          consented_at?: string
          confirmed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          status?: string
          confirm_token?: string
          consent_text?: string
          consented_at?: string
          confirmed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      organization_documents: {
        Row: {
          id: string
          organization_id: string
          doc_type: string
          r2_private_key: string
          label: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          doc_type: string
          r2_private_key: string
          label?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          doc_type?: string
          r2_private_key?: string
          label?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      organization_invitations: {
        Row: {
          id: string
          organization_id: string
          email: string
          role: Database["public"]["Enums"]["org_role"]
          location_ids: string[]
          token: string
          accepted_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          email: string
          role: Database["public"]["Enums"]["org_role"]
          location_ids?: string[]
          token: string
          accepted_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          email?: string
          role?: Database["public"]["Enums"]["org_role"]
          location_ids?: string[]
          token?: string
          accepted_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      organization_members: {
        Row: {
          id: string
          organization_id: string
          user_id: string
          role: Database["public"]["Enums"]["org_role"]
          location_ids: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          user_id: string
          role: Database["public"]["Enums"]["org_role"]
          location_ids?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          user_id?: string
          role?: Database["public"]["Enums"]["org_role"]
          location_ids?: string[]
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      organizations: {
        Row: {
          id: string
          slug: string
          name: string
          org_type: string
          vat_id: string | null
          trade_register: string | null
          ubo_info: Json
          kybc_status: string
          trust_badge: string | null
          vies_checked_at: string | null
          stripe_customer_id: string | null
          stripe_connect_account_id: string | null
          avg_response_minutes: number | null
          rating_avg: number | null
          rating_count: number
          is_frozen: boolean
          imprint_text: string | null
          terms_url: string | null
          privacy_url: string | null
          withdrawal_url: string | null
          crm_settings: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          name: string
          org_type?: string
          vat_id?: string | null
          trade_register?: string | null
          ubo_info?: Json
          kybc_status?: string
          trust_badge?: string | null
          vies_checked_at?: string | null
          stripe_customer_id?: string | null
          stripe_connect_account_id?: string | null
          avg_response_minutes?: number | null
          rating_avg?: number | null
          rating_count?: number
          is_frozen?: boolean
          imprint_text?: string | null
          terms_url?: string | null
          privacy_url?: string | null
          withdrawal_url?: string | null
          crm_settings?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          name?: string
          org_type?: string
          vat_id?: string | null
          trade_register?: string | null
          ubo_info?: Json
          kybc_status?: string
          trust_badge?: string | null
          vies_checked_at?: string | null
          stripe_customer_id?: string | null
          stripe_connect_account_id?: string | null
          avg_response_minutes?: number | null
          rating_avg?: number | null
          rating_count?: number
          is_frozen?: boolean
          imprint_text?: string | null
          terms_url?: string | null
          privacy_url?: string | null
          withdrawal_url?: string | null
          crm_settings?: Json
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      price_history: {
        Row: {
          id: string
          vehicle_id: string
          price_cents: number
          recorded_at: string
        }
        Insert: {
          id?: string
          vehicle_id: string
          price_cents: number
          recorded_at?: string
        }
        Update: {
          id?: string
          vehicle_id?: string
          price_cents?: number
          recorded_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          id: string
          platform_role: Database["public"]["Enums"]["platform_role"] | null
          display_name: string | null
          license_classes: string[]
          household_adults: number | null
          household_kids: number | null
          has_pet: boolean
          target_luggage_kg: number | null
          gdpr_consents: Json
          newsletter_doi_at: string | null
          phone: string | null
          street: string | null
          postal_code: string | null
          city: string | null
          notification_prefs: Json
          deleted_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          platform_role?: Database["public"]["Enums"]["platform_role"] | null
          display_name?: string | null
          license_classes?: string[]
          household_adults?: number | null
          household_kids?: number | null
          has_pet?: boolean
          target_luggage_kg?: number | null
          gdpr_consents?: Json
          newsletter_doi_at?: string | null
          phone?: string | null
          street?: string | null
          postal_code?: string | null
          city?: string | null
          notification_prefs?: Json
          deleted_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          platform_role?: Database["public"]["Enums"]["platform_role"] | null
          display_name?: string | null
          license_classes?: string[]
          household_adults?: number | null
          household_kids?: number | null
          has_pet?: boolean
          target_luggage_kg?: number | null
          gdpr_consents?: Json
          newsletter_doi_at?: string | null
          phone?: string | null
          street?: string | null
          postal_code?: string | null
          city?: string | null
          notification_prefs?: Json
          deleted_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      recently_viewed_vehicles: {
        Row: {
          id: string
          user_id: string
          vehicle_id: string
          viewed_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          vehicle_id: string
          viewed_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          vehicle_id?: string
          viewed_at?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      redirects: {
        Row: {
          id: string
          from_path: string
          to_path: string
          status_code: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          from_path: string
          to_path: string
          status_code?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          from_path?: string
          to_path?: string
          status_code?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      rental_availability: {
        Row: {
          id: string
          organization_id: string
          vehicle_id: string
          starts_on: string
          ends_on: string
          is_available: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          vehicle_id: string
          starts_on: string
          ends_on: string
          is_available?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          vehicle_id?: string
          starts_on?: string
          ends_on?: string
          is_available?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      rental_bookings: {
        Row: {
          id: string
          organization_id: string
          vehicle_id: string
          user_id: string | null
          starts_on: string
          ends_on: string
          status: string
          total_cents: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          vehicle_id: string
          user_id?: string | null
          starts_on: string
          ends_on: string
          status?: string
          total_cents?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          vehicle_id?: string
          user_id?: string | null
          starts_on?: string
          ends_on?: string
          status?: string
          total_cents?: number | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          id: string
          organization_id: string
          user_id: string
          lead_id: string
          rating: number
          comment: string | null
          dealer_reply: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          user_id: string
          lead_id: string
          rating: number
          comment?: string | null
          dealer_reply?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          user_id?: string
          lead_id?: string
          rating?: number
          comment?: string | null
          dealer_reply?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      saved_searches: {
        Row: {
          id: string
          user_id: string
          name: string | null
          filters: Json
          route_geojson: Json | null
          frequency: string | null
          channels: string[]
          last_notified_at: string | null
          confirm_token: string | null
          confirmed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name?: string | null
          filters?: Json
          route_geojson?: Json | null
          frequency?: string | null
          channels?: string[]
          last_notified_at?: string | null
          confirm_token?: string | null
          confirmed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string | null
          filters?: Json
          route_geojson?: Json | null
          frequency?: string | null
          channels?: string[]
          last_notified_at?: string | null
          confirm_token?: string | null
          confirmed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      saved_vehicles: {
        Row: {
          id: string
          user_id: string
          vehicle_id: string
          folder: string | null
          note: string | null
          stars: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          vehicle_id: string
          folder?: string | null
          note?: string | null
          stars?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          vehicle_id?: string
          folder?: string | null
          note?: string | null
          stars?: number | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      seo_landing_pages: {
        Row: {
          id: string
          slug: string
          title: string
          body: string | null
          filters: Json
          status: string
          published_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          title: string
          body?: string | null
          filters?: Json
          status?: string
          published_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          title?: string
          body?: string | null
          filters?: Json
          status?: string
          published_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      stripe_webhook_events: {
        Row: {
          event_id: string
          event_type: string
          payload: Json
          processed_at: string | null
          created_at: string
        }
        Insert: {
          event_id: string
          event_type: string
          payload?: Json
          processed_at?: string | null
          created_at?: string
        }
        Update: {
          event_id?: string
          event_type?: string
          payload?: Json
          processed_at?: string | null
          created_at?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          id: string
          organization_id: string
          tariff_plan_id: string
          stripe_subscription_id: string | null
          status: string
          current_period_end: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          tariff_plan_id: string
          stripe_subscription_id?: string | null
          status?: string
          current_period_end?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          tariff_plan_id?: string
          stripe_subscription_id?: string | null
          status?: string
          current_period_end?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      system_status: {
        Row: {
          id: string
          component: string
          status: string
          details: Json
          checked_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          component: string
          status?: string
          details?: Json
          checked_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          component?: string
          status?: string
          details?: Json
          checked_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      tariff_plans: {
        Row: {
          id: string
          code: string
          name: string
          description: string | null
          stripe_product_id: string | null
          stripe_price_id: string | null
          monthly_price_cents: number | null
          listing_quota: number | null
          is_active: boolean
          features: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          code: string
          name: string
          description?: string | null
          stripe_product_id?: string | null
          stripe_price_id?: string | null
          monthly_price_cents?: number | null
          listing_quota?: number | null
          is_active?: boolean
          features?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          code?: string
          name?: string
          description?: string | null
          stripe_product_id?: string | null
          stripe_price_id?: string | null
          monthly_price_cents?: number | null
          listing_quota?: number | null
          is_active?: boolean
          features?: Json
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_blocks: {
        Row: {
          id: string
          blocker_id: string
          blocked_user_id: string
          created_at: string
        }
        Insert: {
          id?: string
          blocker_id: string
          blocked_user_id: string
          created_at?: string
        }
        Update: {
          id?: string
          blocker_id?: string
          blocked_user_id?: string
          created_at?: string
        }
        Relationships: []
      }
      user_garages: {
        Row: {
          id: string
          user_id: string
          name: string
          tow_capacity_braked_kg: number | null
          tow_capacity_unbraked_kg: number | null
          max_weight_kg: number | null
          curb_weight_kg: number | null
          nose_weight_kg: number | null
          gross_train_weight_kg: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          tow_capacity_braked_kg?: number | null
          tow_capacity_unbraked_kg?: number | null
          max_weight_kg?: number | null
          curb_weight_kg?: number | null
          nose_weight_kg?: number | null
          gross_train_weight_kg?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          tow_capacity_braked_kg?: number | null
          tow_capacity_unbraked_kg?: number | null
          max_weight_kg?: number | null
          curb_weight_kg?: number | null
          nose_weight_kg?: number | null
          gross_train_weight_kg?: number | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      vehicle_documents: {
        Row: {
          id: string
          vehicle_id: string
          doc_type: string
          r2_private_key: string
          label: string | null
          valid_until: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          vehicle_id: string
          doc_type: string
          r2_private_key: string
          label?: string | null
          valid_until?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          vehicle_id?: string
          doc_type?: string
          r2_private_key?: string
          label?: string | null
          valid_until?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      vehicle_features: {
        Row: {
          vehicle_id: string
          feature_id: string
          created_at: string
        }
        Insert: {
          vehicle_id: string
          feature_id: string
          created_at?: string
        }
        Update: {
          vehicle_id?: string
          feature_id?: string
          created_at?: string
        }
        Relationships: []
      }
      vehicle_media: {
        Row: {
          id: string
          vehicle_id: string
          r2_key_thumb: string | null
          r2_key_card: string | null
          r2_key_full: string | null
          width_px: number | null
          height_px: number | null
          category_tag: string | null
          sort_order: number
          gva_compliant: boolean
          phash: string | null
          alt_text: string | null
          is_primary: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          vehicle_id: string
          r2_key_thumb?: string | null
          r2_key_card?: string | null
          r2_key_full?: string | null
          width_px?: number | null
          height_px?: number | null
          category_tag?: string | null
          sort_order?: number
          gva_compliant?: boolean
          phash?: string | null
          alt_text?: string | null
          is_primary?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          vehicle_id?: string
          r2_key_thumb?: string | null
          r2_key_card?: string | null
          r2_key_full?: string | null
          width_px?: number | null
          height_px?: number | null
          category_tag?: string | null
          sort_order?: number
          gva_compliant?: boolean
          phash?: string | null
          alt_text?: string | null
          is_primary?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      vehicles: {
        Row: {
          id: string
          organization_id: string | null
          seller_user_id: string | null
          location_id: string | null
          slug: string
          category: Database["public"]["Enums"]["vehicle_category"]
          offer_type: Database["public"]["Enums"]["offer_type"]
          status: Database["public"]["Enums"]["vehicle_status"]
          condition: string | null
          make: string | null
          series: string | null
          model: string | null
          title: string
          description: string | null
          price_cents: number | null
          previous_price_cents: number | null
          discount_percent: number | null
          monthly_rate_cents: number | null
          vat_mode: Database["public"]["Enums"]["vat_mode"] | null
          first_registration: string | null
          model_year: number | null
          owners_count: number | null
          is_ex_rental: boolean
          service_book: boolean | null
          accident_status: string | null
          hail_damage: boolean
          moisture_damage: boolean
          available_from: string | null
          length_cm: number | null
          width_cm: number | null
          height_cm: number | null
          interior_height_cm: number | null
          gvw_kg: number | null
          mass_in_running_order_kg: number | null
          weighed_actual_kg: number | null
          uprating_possible: boolean | null
          downrating_3500_possible: boolean | null
          sleeps: number | null
          bed_types: string[]
          min_bed_length_cm: number | null
          requires_dinette_conversion: boolean
          bath_type: string | null
          wc_type: string | null
          fridge_type: string | null
          fridge_volume_l: number | null
          g607_valid_until: string | null
          hu_au_valid_until: string | null
          damp_test_valid_until: string | null
          warranty_months: number | null
          registration_class: Database["public"]["Enums"]["registration_class"] | null
          vin: string | null
          search_tsv: unknown | null
          geo_point: unknown | null
          quality_score: number
          fraud_risk_score: number
          dms_external_id: string | null
          is_top: boolean
          is_highlight: boolean
          is_gallery: boolean
          export_paused: boolean
          sold_at: string | null
          published_at: string | null
          embedding: unknown | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id?: string | null
          seller_user_id?: string | null
          location_id?: string | null
          slug: string
          category: Database["public"]["Enums"]["vehicle_category"]
          offer_type?: Database["public"]["Enums"]["offer_type"]
          status?: Database["public"]["Enums"]["vehicle_status"]
          condition?: string | null
          make?: string | null
          series?: string | null
          model?: string | null
          title: string
          description?: string | null
          price_cents?: number | null
          previous_price_cents?: number | null
          discount_percent?: number | null
          monthly_rate_cents?: number | null
          vat_mode?: Database["public"]["Enums"]["vat_mode"] | null
          first_registration?: string | null
          model_year?: number | null
          owners_count?: number | null
          is_ex_rental?: boolean
          service_book?: boolean | null
          accident_status?: string | null
          hail_damage?: boolean
          moisture_damage?: boolean
          available_from?: string | null
          length_cm?: number | null
          width_cm?: number | null
          height_cm?: number | null
          interior_height_cm?: number | null
          gvw_kg?: number | null
          mass_in_running_order_kg?: number | null
          weighed_actual_kg?: number | null
          uprating_possible?: boolean | null
          downrating_3500_possible?: boolean | null
          sleeps?: number | null
          bed_types?: string[]
          min_bed_length_cm?: number | null
          requires_dinette_conversion?: boolean
          bath_type?: string | null
          wc_type?: string | null
          fridge_type?: string | null
          fridge_volume_l?: number | null
          g607_valid_until?: string | null
          hu_au_valid_until?: string | null
          damp_test_valid_until?: string | null
          warranty_months?: number | null
          registration_class?: Database["public"]["Enums"]["registration_class"] | null
          vin?: string | null
          search_tsv?: unknown | null
          geo_point?: unknown | null
          quality_score?: number
          fraud_risk_score?: number
          dms_external_id?: string | null
          is_top?: boolean
          is_highlight?: boolean
          is_gallery?: boolean
          export_paused?: boolean
          sold_at?: string | null
          published_at?: string | null
          embedding?: unknown | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string | null
          seller_user_id?: string | null
          location_id?: string | null
          slug?: string
          category?: Database["public"]["Enums"]["vehicle_category"]
          offer_type?: Database["public"]["Enums"]["offer_type"]
          status?: Database["public"]["Enums"]["vehicle_status"]
          condition?: string | null
          make?: string | null
          series?: string | null
          model?: string | null
          title?: string
          description?: string | null
          price_cents?: number | null
          previous_price_cents?: number | null
          discount_percent?: number | null
          monthly_rate_cents?: number | null
          vat_mode?: Database["public"]["Enums"]["vat_mode"] | null
          first_registration?: string | null
          model_year?: number | null
          owners_count?: number | null
          is_ex_rental?: boolean
          service_book?: boolean | null
          accident_status?: string | null
          hail_damage?: boolean
          moisture_damage?: boolean
          available_from?: string | null
          length_cm?: number | null
          width_cm?: number | null
          height_cm?: number | null
          interior_height_cm?: number | null
          gvw_kg?: number | null
          mass_in_running_order_kg?: number | null
          weighed_actual_kg?: number | null
          uprating_possible?: boolean | null
          downrating_3500_possible?: boolean | null
          sleeps?: number | null
          bed_types?: string[]
          min_bed_length_cm?: number | null
          requires_dinette_conversion?: boolean
          bath_type?: string | null
          wc_type?: string | null
          fridge_type?: string | null
          fridge_volume_l?: number | null
          g607_valid_until?: string | null
          hu_au_valid_until?: string | null
          damp_test_valid_until?: string | null
          warranty_months?: number | null
          registration_class?: Database["public"]["Enums"]["registration_class"] | null
          vin?: string | null
          search_tsv?: unknown | null
          geo_point?: unknown | null
          quality_score?: number
          fraud_risk_score?: number
          dms_external_id?: string | null
          is_top?: boolean
          is_highlight?: boolean
          is_gallery?: boolean
          export_paused?: boolean
          sold_at?: string | null
          published_at?: string | null
          embedding?: unknown | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      organizations_public: {
        Row: {
          id: string | null
          slug: string | null
          name: string | null
          org_type: string | null
          trust_badge: string | null
          avg_response_minutes: number | null
          rating_avg: number | null
          rating_count: number | null
          imprint_text: string | null
          terms_url: string | null
          privacy_url: string | null
          withdrawal_url: string | null
          created_at: string | null
          updated_at: string | null
        }
        Relationships: []
      }
      vehicles_public: {
        Row: {
          id: string | null
          organization_id: string | null
          location_id: string | null
          slug: string | null
          category: Database["public"]["Enums"]["vehicle_category"] | null
          offer_type: Database["public"]["Enums"]["offer_type"] | null
          status: Database["public"]["Enums"]["vehicle_status"] | null
          condition: string | null
          make: string | null
          series: string | null
          model: string | null
          title: string | null
          description: string | null
          price_cents: number | null
          previous_price_cents: number | null
          discount_percent: number | null
          monthly_rate_cents: number | null
          vat_mode: Database["public"]["Enums"]["vat_mode"] | null
          first_registration: string | null
          model_year: number | null
          owners_count: number | null
          is_ex_rental: boolean | null
          service_book: boolean | null
          accident_status: string | null
          hail_damage: boolean | null
          moisture_damage: boolean | null
          available_from: string | null
          length_cm: number | null
          width_cm: number | null
          height_cm: number | null
          interior_height_cm: number | null
          gvw_kg: number | null
          mass_in_running_order_kg: number | null
          weighed_actual_kg: number | null
          uprating_possible: boolean | null
          downrating_3500_possible: boolean | null
          sleeps: number | null
          bed_types: string[] | null
          min_bed_length_cm: number | null
          requires_dinette_conversion: boolean | null
          bath_type: string | null
          wc_type: string | null
          fridge_type: string | null
          fridge_volume_l: number | null
          g607_valid_until: string | null
          hu_au_valid_until: string | null
          damp_test_valid_until: string | null
          warranty_months: number | null
          registration_class: Database["public"]["Enums"]["registration_class"] | null
          vin: string | null
          geo_point: unknown | null
          quality_score: number | null
          sold_at: string | null
          published_at: string | null
          created_at: string | null
          updated_at: string | null
        }
        Relationships: []
      }
      locations_public: {
        Row: {
          id: string | null
          organization_id: string | null
          name: string | null
          street: string | null
          postal_code: string | null
          city: string | null
          state: string | null
          country: string | null
          sales_hours: Json | null
          workshop_hours: Json | null
          services: string[] | null
          lat: number | null
          lng: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      match_vehicles: {
        Args: { query_embedding: string; match_count?: number }
        Returns: Array<{
          id: string
          slug: string
          title: string
          price_cents: number | null
          category: Database["public"]["Enums"]["vehicle_category"]
          similarity: number
        }>
      }
      create_dealer_organization: {
        Args: { p_name: string; p_slug: string }
        Returns: string
      }
      record_listing_event: {
        Args: { p_vehicle_id: string; p_event_type: string }
        Returns: undefined
      }
      is_org_member: {
        Args: { org_id: string; allowed_roles: Database["public"]["Enums"]["org_role"][] }
        Returns: boolean
      }
      is_platform_role: {
        Args: { allowed_roles: Database["public"]["Enums"]["platform_role"][] }
        Returns: boolean
      }
      search_vehicles: {
        Args: {
          filters?: Json
          sort_key?: string
          page?: number
          page_size?: number
        }
        Returns: Json
      }
    }
    Enums: {
      einvoice_status: "created" | "xml_validated" | "sent" | "gobd_archived" | "failed"
      lead_stage: "new" | "in_progress" | "viewing_video" | "offer" | "won" | "lost"
      offer_type: "buy" | "financing" | "rent"
      org_role: "owner" | "location_manager" | "sales" | "inventory" | "accounting" | "viewer"
      platform_role: "super_admin" | "moderator" | "finance" | "support" | "content_seo"
      registration_class: "M1_SA" | "M1_PKW" | "SE"
      vat_mode: "mwst_ausweisbar" | "diff_25a" | "privat" | "export_netto"
      vehicle_category: "motorhome" | "caravan" | "cabin" | "mobile_home"
      vehicle_status: "draft" | "pending" | "active" | "reserved" | "sold" | "archived"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database["public"]

export type Tables<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Row"]
export type TablesInsert<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Update"]
export type Enums<T extends keyof PublicSchema["Enums"]> = PublicSchema["Enums"][T]

