export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ai_eval_results: {
        Row: {
          case_id: string
          category: string
          created_at: string
          expected: string
          id: string
          judge_notes: string | null
          passed: boolean
          prompt: string
          response: string
          run_id: string
          score: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          case_id: string
          category: string
          created_at?: string
          expected: string
          id?: string
          judge_notes?: string | null
          passed: boolean
          prompt: string
          response: string
          run_id: string
          score: number
          user_id: string
        }
        Update: {
          case_id?: string
          category?: string
          created_at?: string
          expected?: string
          id?: string
          judge_notes?: string | null
          passed?: boolean
          prompt?: string
          response?: string
          run_id?: string
          score?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_eval_results_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "ai_eval_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_eval_runs: {
        Row: {
          avg_score: number
          created_at: string
          id: string
          notes: string | null
          passed: number
          suite: string
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avg_score?: number
          created_at?: string
          id?: string
          notes?: string | null
          passed?: number
          suite: string
          total?: number
          user_id: string
        }
        Update: {
          avg_score?: number
          created_at?: string
          id?: string
          notes?: string | null
          passed?: number
          suite?: string
          total?: number
          user_id?: string
        }
        Relationships: []
      }
      ai_feedback: {
        Row: {
          category_scores: NonNullable<Json>
          created_at: string
          document_id: string | null
          id: string
          project_instance_id: string | null
          recommendations: NonNullable<Json>
          score: number | null
          strengths: NonNullable<Json>
          summary: string
          user_id: string
          weaknesses: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          category_scores?: NonNullable<Json>
          created_at?: string
          document_id?: string | null
          id?: string
          project_instance_id?: string | null
          recommendations?: NonNullable<Json>
          score?: number | null
          strengths?: NonNullable<Json>
          summary: string
          user_id: string
          weaknesses?: NonNullable<Json>
        }
        Update: {
          category_scores?: NonNullable<Json>
          created_at?: string
          document_id?: string | null
          id?: string
          project_instance_id?: string | null
          recommendations?: NonNullable<Json>
          score?: number | null
          strengths?: NonNullable<Json>
          summary?: string
          user_id?: string
          weaknesses?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "ai_feedback_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_feedback_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_lines: {
        Row: {
          amount: number
          category: string
          created_at: string
          description: string | null
          id: string
          kind: Database["public"]["Enums"]["budget_kind"]
          line_date: string
          project_instance_id: string | null
          user_id: string
          vendor: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          created_at?: string
          description?: string | null
          id?: string
          kind: Database["public"]["Enums"]["budget_kind"]
          line_date?: string
          project_instance_id?: string | null
          user_id: string
          vendor?: string | null
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["budget_kind"]
          line_date?: string
          project_instance_id?: string | null
          user_id?: string
          vendor?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "budget_lines_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      certificates: {
        Row: {
          certificate_status: string
          competencies: NonNullable<Json>
          completion_date: string
          created_at: string
          development_areas: NonNullable<Json>
          grade: string
          id: string
          issued_at: string
          outcome_id: string | null
          overall_score: number
          performance_breakdown: NonNullable<Json>
          programme_name: string
          project_instance_id: string | null
          project_name: string
          recipient_name: string
          revocation_reason: string | null
          revoked_at: string | null
          signature_version: string
          simulated_budget: string | null
          simulated_role: string
          simulated_timeline: string | null
          strengths: NonNullable<Json>
          superseded_by: string | null
          template_version: string
          updated_at: string
          user_id: string
          verification_code: string
        }
        ComputedFields: never
        Insert: {
          certificate_status?: string
          competencies?: NonNullable<Json>
          completion_date?: string
          created_at?: string
          development_areas?: NonNullable<Json>
          grade?: string
          id?: string
          issued_at?: string
          outcome_id?: string | null
          overall_score?: number
          performance_breakdown?: NonNullable<Json>
          programme_name: string
          project_instance_id?: string | null
          project_name: string
          recipient_name: string
          revocation_reason?: string | null
          revoked_at?: string | null
          signature_version?: string
          simulated_budget?: string | null
          simulated_role: string
          simulated_timeline?: string | null
          strengths?: NonNullable<Json>
          superseded_by?: string | null
          template_version?: string
          updated_at?: string
          user_id: string
          verification_code: string
        }
        Update: {
          certificate_status?: string
          competencies?: NonNullable<Json>
          completion_date?: string
          created_at?: string
          development_areas?: NonNullable<Json>
          grade?: string
          id?: string
          issued_at?: string
          outcome_id?: string | null
          overall_score?: number
          performance_breakdown?: NonNullable<Json>
          programme_name?: string
          project_instance_id?: string | null
          project_name?: string
          recipient_name?: string
          revocation_reason?: string | null
          revoked_at?: string | null
          signature_version?: string
          simulated_budget?: string | null
          simulated_role?: string
          simulated_timeline?: string | null
          strengths?: NonNullable<Json>
          superseded_by?: string | null
          template_version?: string
          updated_at?: string
          user_id?: string
          verification_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificates_outcome_id_fkey"
            columns: ["outcome_id"]
            isOneToOne: false
            referencedRelation: "project_outcomes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certificates_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certificates_superseded_by_fkey"
            columns: ["superseded_by"]
            isOneToOne: false
            referencedRelation: "certificates"
            referencedColumns: ["id"]
          },
        ]
      }
      change_requests: {
        Row: {
          cost_impact: number
          created_at: string
          decided_at: string | null
          decision_notes: string | null
          description: string
          id: string
          impact_assessment: string | null
          linked_task_id: string | null
          origin: string
          project_instance_id: string | null
          requested_by: string
          risk_impact: Database["public"]["Enums"]["cr_risk"]
          schedule_impact_days: number
          status: Database["public"]["Enums"]["cr_status"]
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cost_impact?: number
          created_at?: string
          decided_at?: string | null
          decision_notes?: string | null
          description: string
          id?: string
          impact_assessment?: string | null
          linked_task_id?: string | null
          origin?: string
          project_instance_id?: string | null
          requested_by: string
          risk_impact?: Database["public"]["Enums"]["cr_risk"]
          schedule_impact_days?: number
          status?: Database["public"]["Enums"]["cr_status"]
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cost_impact?: number
          created_at?: string
          decided_at?: string | null
          decision_notes?: string | null
          description?: string
          id?: string
          impact_assessment?: string | null
          linked_task_id?: string | null
          origin?: string
          project_instance_id?: string | null
          requested_by?: string
          risk_impact?: Database["public"]["Enums"]["cr_risk"]
          schedule_impact_days?: number
          status?: Database["public"]["Enums"]["cr_status"]
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "change_requests_linked_task_id_fkey"
            columns: ["linked_task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      chapter_progress: {
        Row: {
          chapter_id: string
          completed_at: string | null
          created_at: string
          id: string
          project_instance_id: string
          score: number | null
          started_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chapter_id: string
          completed_at?: string | null
          created_at?: string
          id?: string
          project_instance_id: string
          score?: number | null
          started_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          chapter_id?: string
          completed_at?: string | null
          created_at?: string
          id?: string
          project_instance_id?: string
          score?: number | null
          started_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chapter_progress_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "project_chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chapter_progress_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      comms_messages: {
        Row: {
          attachment_kind: string | null
          attachment_label: string | null
          attachment_ref: string | null
          body: string
          created_at: string
          direction: string
          escalated_at: string | null
          from_role: string
          id: string
          msg_type: string
          project_instance_id: string | null
          sentiment: string | null
          subject: string
          thread_id: string
          to_roles: string[]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_kind?: string | null
          attachment_label?: string | null
          attachment_ref?: string | null
          body: string
          created_at?: string
          direction: string
          escalated_at?: string | null
          from_role: string
          id?: string
          msg_type: string
          project_instance_id?: string | null
          sentiment?: string | null
          subject: string
          thread_id?: string
          to_roles?: string[]
          user_id: string
        }
        Update: {
          attachment_kind?: string | null
          attachment_label?: string | null
          attachment_ref?: string | null
          body?: string
          created_at?: string
          direction?: string
          escalated_at?: string | null
          from_role?: string
          id?: string
          msg_type?: string
          project_instance_id?: string | null
          sentiment?: string | null
          subject?: string
          thread_id?: string
          to_roles?: string[]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comms_messages_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          approved_at: string | null
          artifact_type: string | null
          content_excerpt: string | null
          created_at: string
          id: string
          mime_type: string | null
          project_instance_id: string | null
          quality_score: number | null
          review_feedback: Json | null
          reviewed_at: string | null
          reviewer_name: string | null
          size_bytes: number | null
          status: string
          storage_path: string
          submitted_at: string | null
          title: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          artifact_type?: string | null
          content_excerpt?: string | null
          created_at?: string
          id?: string
          mime_type?: string | null
          project_instance_id?: string | null
          quality_score?: number | null
          review_feedback?: Json | null
          reviewed_at?: string | null
          reviewer_name?: string | null
          size_bytes?: number | null
          status?: string
          storage_path: string
          submitted_at?: string | null
          title: string
          user_id: string
          version?: number
        }
        Update: {
          approved_at?: string | null
          artifact_type?: string | null
          content_excerpt?: string | null
          created_at?: string
          id?: string
          mime_type?: string | null
          project_instance_id?: string | null
          quality_score?: number | null
          review_feedback?: Json | null
          reviewed_at?: string | null
          reviewer_name?: string | null
          size_bytes?: number | null
          status?: string
          storage_path?: string
          submitted_at?: string | null
          title?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "documents_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      early_access_signups: {
        Row: {
          country: string | null
          created_at: string
          desired_role: string
          email: string
          experience_level: string | null
          id: string
          name: string
          referral_code: string | null
          referred_by_code: string | null
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string
          desired_role: string
          email: string
          experience_level?: string | null
          id?: string
          name: string
          referral_code?: string | null
          referred_by_code?: string | null
        }
        Update: {
          country?: string | null
          created_at?: string
          desired_role?: string
          email?: string
          experience_level?: string | null
          id?: string
          name?: string
          referral_code?: string | null
          referred_by_code?: string | null
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      enrolments: {
        Row: {
          amount: number
          country: string
          created_at: string
          currency: string
          email: string
          full_name: string | null
          id: string
          paid_at: string | null
          provider: string
          provider_ref: string | null
          status: string
          updated_at: string
          user_id: string | null
          utm: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          amount: number
          country: string
          created_at?: string
          currency: string
          email: string
          full_name?: string | null
          id?: string
          paid_at?: string | null
          provider: string
          provider_ref?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
          utm?: NonNullable<Json>
        }
        Update: {
          amount?: number
          country?: string
          created_at?: string
          currency?: string
          email?: string
          full_name?: string | null
          id?: string
          paid_at?: string | null
          provider?: string
          provider_ref?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
          utm?: NonNullable<Json>
        }
        Relationships: []
      }
      inbox_messages: {
        Row: {
          body: string
          created_at: string
          escalated_at: string | null
          id: string
          project_instance_id: string | null
          read: boolean
          sender_name: string
          sender_role: string
          subject: string
          tone: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          escalated_at?: string | null
          id?: string
          project_instance_id?: string | null
          read?: boolean
          sender_name: string
          sender_role: string
          subject: string
          tone?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          escalated_at?: string | null
          id?: string
          project_instance_id?: string | null
          read?: boolean
          sender_name?: string
          sender_role?: string
          subject?: string
          tone?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inbox_messages_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      landing_settings: {
        Row: {
          checkout_note: string | null
          enrolment_open: boolean
          founding_places: number
          hero_variant: string
          id: number
          price_inr: number
          price_ngn: number
          price_usd: number
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          checkout_note?: string | null
          enrolment_open?: boolean
          founding_places?: number
          hero_variant?: string
          id?: number
          price_inr?: number
          price_ngn?: number
          price_usd?: number
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          checkout_note?: string | null
          enrolment_open?: boolean
          founding_places?: number
          hero_variant?: string
          id?: number
          price_inr?: number
          price_ngn?: number
          price_usd?: number
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      learner_events: {
        Row: {
          campaign: NonNullable<Json>
          created_at: string
          event: string
          id: string
          project_instance_id: string | null
          props: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          campaign?: NonNullable<Json>
          created_at?: string
          event: string
          id?: string
          project_instance_id?: string | null
          props?: NonNullable<Json>
          user_id: string
        }
        Update: {
          campaign?: NonNullable<Json>
          created_at?: string
          event?: string
          id?: string
          project_instance_id?: string | null
          props?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "learner_events_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons_learned_docs: {
        Row: {
          approval_status: string
          approved_at: string | null
          completion_pct: number
          created_at: string
          id: string
          linked_task_id: string | null
          payload: NonNullable<Json>
          project_instance_id: string | null
          sponsor_comment: string | null
          status: string
          submitted_at: string | null
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          approved_at?: string | null
          completion_pct?: number
          created_at?: string
          id?: string
          linked_task_id?: string | null
          payload?: NonNullable<Json>
          project_instance_id?: string | null
          sponsor_comment?: string | null
          status?: string
          submitted_at?: string | null
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          approval_status?: string
          approved_at?: string | null
          completion_pct?: number
          created_at?: string
          id?: string
          linked_task_id?: string | null
          payload?: NonNullable<Json>
          project_instance_id?: string | null
          sponsor_comment?: string | null
          status?: string
          submitted_at?: string | null
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      lessons_learned_versions: {
        Row: {
          completion_pct: number
          doc_id: string
          id: string
          payload: NonNullable<Json>
          submitted_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          completion_pct: number
          doc_id: string
          id?: string
          payload: NonNullable<Json>
          submitted_at?: string
          user_id: string
          version: number
        }
        Update: {
          completion_pct?: number
          doc_id?: string
          id?: string
          payload?: NonNullable<Json>
          submitted_at?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "lessons_learned_versions_doc_id_fkey"
            columns: ["doc_id"]
            isOneToOne: false
            referencedRelation: "lessons_learned_docs"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_assets: {
        Row: {
          asset_type: string | null
          audience: string | null
          brief: string
          campaign: string | null
          channel: string | null
          content: NonNullable<Json>
          created_at: string
          id: string
          kind: string
          platform: string | null
          prompt: string | null
          tags: string[] | null
          title: string
          tone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          asset_type?: string | null
          audience?: string | null
          brief: string
          campaign?: string | null
          channel?: string | null
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          kind: string
          platform?: string | null
          prompt?: string | null
          tags?: string[] | null
          title: string
          tone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          asset_type?: string | null
          audience?: string | null
          brief?: string
          campaign?: string | null
          channel?: string | null
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          kind?: string
          platform?: string | null
          prompt?: string | null
          tags?: string[] | null
          title?: string
          tone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      meetings: {
        Row: {
          agenda: string | null
          ai_summary: string | null
          attendees: NonNullable<Json>
          created_at: string
          decisions: string | null
          held: boolean
          id: string
          kind: Database["public"]["Enums"]["meeting_kind"]
          minutes: string | null
          minutes_sent_at: string | null
          project_instance_id: string | null
          scheduled_at: string
          title: string
          transcript: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agenda?: string | null
          ai_summary?: string | null
          attendees?: NonNullable<Json>
          created_at?: string
          decisions?: string | null
          held?: boolean
          id?: string
          kind: Database["public"]["Enums"]["meeting_kind"]
          minutes?: string | null
          minutes_sent_at?: string | null
          project_instance_id?: string | null
          scheduled_at?: string
          title: string
          transcript?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          agenda?: string | null
          ai_summary?: string | null
          attendees?: NonNullable<Json>
          created_at?: string
          decisions?: string | null
          held?: boolean
          id?: string
          kind?: Database["public"]["Enums"]["meeting_kind"]
          minutes?: string | null
          minutes_sent_at?: string | null
          project_instance_id?: string | null
          scheduled_at?: string
          title?: string
          transcript?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "meetings_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      partnership_brochure: {
        Row: {
          file_name: string
          id: boolean
          size_bytes: number
          storage_path: string
          uploaded_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          file_name: string
          id?: boolean
          size_bytes: number
          storage_path: string
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Update: {
          file_name?: string
          id?: boolean
          size_bytes?: number
          storage_path?: string
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      partnership_enquiries: {
        Row: {
          country: string
          created_at: string
          full_name: string
          id: string
          job_title: string
          learner_estimate: string
          message: string
          organisation: string
          organisation_type: string
          partnership_interest: string
          privacy_notice_version: string
          referrer: string | null
          status: string
          updated_at: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
          work_email: string
        }
        ComputedFields: never
        Insert: {
          country?: string
          created_at?: string
          full_name: string
          id?: string
          job_title?: string
          learner_estimate?: string
          message?: string
          organisation: string
          organisation_type?: string
          partnership_interest?: string
          privacy_notice_version?: string
          referrer?: string | null
          status?: string
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          work_email: string
        }
        Update: {
          country?: string
          created_at?: string
          full_name?: string
          id?: string
          job_title?: string
          learner_estimate?: string
          message?: string
          organisation?: string
          organisation_type?: string
          partnership_interest?: string
          privacy_notice_version?: string
          referrer?: string | null
          status?: string
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          work_email?: string
        }
        Relationships: []
      }
      performance_reviews: {
        Row: {
          created_at: string
          highlights: NonNullable<Json>
          id: string
          improvements: NonNullable<Json>
          narrative: string
          overall_score: number
          project_instance_id: string | null
          reviewer_name: string
          score_decision: number
          score_delivery: number
          score_stakeholder: number
          user_id: string
          week_number: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          highlights?: NonNullable<Json>
          id?: string
          improvements?: NonNullable<Json>
          narrative: string
          overall_score: number
          project_instance_id?: string | null
          reviewer_name?: string
          score_decision: number
          score_delivery: number
          score_stakeholder: number
          user_id: string
          week_number: number
        }
        Update: {
          created_at?: string
          highlights?: NonNullable<Json>
          id?: string
          improvements?: NonNullable<Json>
          narrative?: string
          overall_score?: number
          project_instance_id?: string | null
          reviewer_name?: string
          score_decision?: number
          score_delivery?: number
          score_stakeholder?: number
          user_id?: string
          week_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "performance_reviews_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      phase_gates: {
        Row: {
          created_at: string
          decided_at: string | null
          feedback: Json | null
          id: string
          opened_at: string | null
          phase: Database["public"]["Enums"]["gate_phase"]
          project_instance_id: string | null
          score: number | null
          status: Database["public"]["Enums"]["gate_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decided_at?: string | null
          feedback?: Json | null
          id?: string
          opened_at?: string | null
          phase: Database["public"]["Enums"]["gate_phase"]
          project_instance_id?: string | null
          score?: number | null
          status?: Database["public"]["Enums"]["gate_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          feedback?: Json | null
          id?: string
          opened_at?: string | null
          phase?: Database["public"]["Enums"]["gate_phase"]
          project_instance_id?: string | null
          score?: number | null
          status?: Database["public"]["Enums"]["gate_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "phase_gates_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          access_source: string
          access_tier: string
          avatar_url: string | null
          campaign: NonNullable<Json>
          career_goal: string | null
          company: string
          country: string | null
          created_at: string
          current_project_instance_id: string | null
          display_name: string | null
          email: string | null
          first_name: string | null
          free_preview_completed_at: string | null
          id: string
          last_active_at: string | null
          last_login_at: string | null
          last_name: string | null
          manager: string
          onboarded: boolean
          preferred_name: string | null
          project_name: string
          role: string
          sign_up_at: string
          start_date: string | null
          unlocked_at: string | null
        }
        ComputedFields: never
        Insert: {
          access_source?: string
          access_tier?: string
          avatar_url?: string | null
          campaign?: NonNullable<Json>
          career_goal?: string | null
          company?: string
          country?: string | null
          created_at?: string
          current_project_instance_id?: string | null
          display_name?: string | null
          email?: string | null
          first_name?: string | null
          free_preview_completed_at?: string | null
          id: string
          last_active_at?: string | null
          last_login_at?: string | null
          last_name?: string | null
          manager?: string
          onboarded?: boolean
          preferred_name?: string | null
          project_name?: string
          role?: string
          sign_up_at?: string
          start_date?: string | null
          unlocked_at?: string | null
        }
        Update: {
          access_source?: string
          access_tier?: string
          avatar_url?: string | null
          campaign?: NonNullable<Json>
          career_goal?: string | null
          company?: string
          country?: string | null
          created_at?: string
          current_project_instance_id?: string | null
          display_name?: string | null
          email?: string | null
          first_name?: string | null
          free_preview_completed_at?: string | null
          id?: string
          last_active_at?: string | null
          last_login_at?: string | null
          last_name?: string | null
          manager?: string
          onboarded?: boolean
          preferred_name?: string | null
          project_name?: string
          role?: string
          sign_up_at?: string
          start_date?: string | null
          unlocked_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_current_project_instance_id_fkey"
            columns: ["current_project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      programme_purchases: {
        Row: {
          amount: number
          amount_refunded: number
          country: string
          created_at: string
          currency: string
          disputed_at: string | null
          id: string
          metadata: NonNullable<Json>
          paid_at: string | null
          provider: string
          provider_ref: string
          refunded_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          amount_refunded?: number
          country: string
          created_at?: string
          currency: string
          disputed_at?: string | null
          id?: string
          metadata?: NonNullable<Json>
          paid_at?: string | null
          provider: string
          provider_ref: string
          refunded_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          amount_refunded?: number
          country?: string
          created_at?: string
          currency?: string
          disputed_at?: string | null
          id?: string
          metadata?: NonNullable<Json>
          paid_at?: string | null
          provider?: string
          provider_ref?: string
          refunded_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      project_artifacts: {
        Row: {
          approved_at: string | null
          artifact_type: string
          content_markdown: string | null
          created_at: string
          id: string
          is_latest: boolean
          payload: NonNullable<Json>
          project_instance_id: string | null
          project_name: string | null
          review_result: Json | null
          reviewer_name: string | null
          simulated_role: string | null
          source_id: string | null
          source_table: string | null
          status: string
          submitted_at: string | null
          title: string
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          artifact_type: string
          content_markdown?: string | null
          created_at?: string
          id?: string
          is_latest?: boolean
          payload?: NonNullable<Json>
          project_instance_id?: string | null
          project_name?: string | null
          review_result?: Json | null
          reviewer_name?: string | null
          simulated_role?: string | null
          source_id?: string | null
          source_table?: string | null
          status?: string
          submitted_at?: string | null
          title: string
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          approved_at?: string | null
          artifact_type?: string
          content_markdown?: string | null
          created_at?: string
          id?: string
          is_latest?: boolean
          payload?: NonNullable<Json>
          project_instance_id?: string | null
          project_name?: string | null
          review_result?: Json | null
          reviewer_name?: string | null
          simulated_role?: string | null
          source_id?: string | null
          source_table?: string | null
          status?: string
          submitted_at?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_artifacts_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      project_chapters: {
        Row: {
          chapter_number: number
          completion_hint: string | null
          created_at: string
          id: string
          objective: string
          phase: string
          slug: string
          summary: string
          template_id: string
          title: string
          unlock_after_chapter: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chapter_number: number
          completion_hint?: string | null
          created_at?: string
          id?: string
          objective: string
          phase: string
          slug: string
          summary: string
          template_id: string
          title: string
          unlock_after_chapter?: number | null
          updated_at?: string
        }
        Update: {
          chapter_number?: number
          completion_hint?: string | null
          created_at?: string
          id?: string
          objective?: string
          phase?: string
          slug?: string
          summary?: string
          template_id?: string
          title?: string
          unlock_after_chapter?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_chapters_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "project_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      project_charter_versions: {
        Row: {
          charter_id: string
          completion_pct: number
          id: string
          payload: NonNullable<Json>
          submitted_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          charter_id: string
          completion_pct?: number
          id?: string
          payload: NonNullable<Json>
          submitted_at?: string
          user_id: string
          version: number
        }
        Update: {
          charter_id?: string
          completion_pct?: number
          id?: string
          payload?: NonNullable<Json>
          submitted_at?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_charter_versions_charter_id_fkey"
            columns: ["charter_id"]
            isOneToOne: false
            referencedRelation: "project_charters"
            referencedColumns: ["id"]
          },
        ]
      }
      project_charters: {
        Row: {
          approval_status: string
          approved_at: string | null
          completion_pct: number
          created_at: string
          id: string
          linked_task_id: string | null
          payload: NonNullable<Json>
          project_instance_id: string | null
          sponsor_comment: string | null
          status: string
          submitted_at: string | null
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          approved_at?: string | null
          completion_pct?: number
          created_at?: string
          id?: string
          linked_task_id?: string | null
          payload?: NonNullable<Json>
          project_instance_id?: string | null
          sponsor_comment?: string | null
          status?: string
          submitted_at?: string | null
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          approval_status?: string
          approved_at?: string | null
          completion_pct?: number
          created_at?: string
          id?: string
          linked_task_id?: string | null
          payload?: NonNullable<Json>
          project_instance_id?: string | null
          sponsor_comment?: string | null
          status?: string
          submitted_at?: string | null
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_charters_linked_task_id_fkey"
            columns: ["linked_task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_charters_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      project_instances: {
        Row: {
          completed_at: string | null
          created_at: string
          current_phase: string
          display_name: string | null
          id: string
          intro_seen_at: string | null
          last_active_at: string
          progress_pct: number
          seeded: boolean
          started_at: string
          status: string
          template_id: string
          tour_completed_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          current_phase?: string
          display_name?: string | null
          id?: string
          intro_seen_at?: string | null
          last_active_at?: string
          progress_pct?: number
          seeded?: boolean
          started_at?: string
          status?: string
          template_id: string
          tour_completed_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          current_phase?: string
          display_name?: string | null
          id?: string
          intro_seen_at?: string | null
          last_active_at?: string
          progress_pct?: number
          seeded?: boolean
          started_at?: string
          status?: string
          template_id?: string
          tour_completed_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_instances_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "project_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      project_outcomes: {
        Row: {
          breakdown: NonNullable<Json>
          completed_at: string
          created_at: string
          grade: string
          highlights: NonNullable<Json>
          id: string
          project_instance_id: string
          score: number
          share_slug: string
          template_title: string
          updated_at: string
          user_display_name: string | null
          user_id: string
          user_role: string | null
        }
        ComputedFields: never
        Insert: {
          breakdown?: NonNullable<Json>
          completed_at?: string
          created_at?: string
          grade?: string
          highlights?: NonNullable<Json>
          id?: string
          project_instance_id: string
          score?: number
          share_slug?: string
          template_title: string
          updated_at?: string
          user_display_name?: string | null
          user_id: string
          user_role?: string | null
        }
        Update: {
          breakdown?: NonNullable<Json>
          completed_at?: string
          created_at?: string
          grade?: string
          highlights?: NonNullable<Json>
          id?: string
          project_instance_id?: string
          score?: number
          share_slug?: string
          template_title?: string
          updated_at?: string
          user_display_name?: string | null
          user_id?: string
          user_role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_outcomes_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      project_templates: {
        Row: {
          category: string
          chapters_count: number | null
          created_at: string
          description: string
          difficulty: string
          duration_days: number
          estimated_hours: string | null
          icon: string
          id: string
          is_playable: boolean
          is_recommended: boolean
          key_skills: string[]
          pm_name: string | null
          pm_role: string | null
          slug: string
          sort_order: number
          sponsor_name: string | null
          sponsor_role: string | null
          stakeholder_count: number
          stakeholders: NonNullable<Json>
          title: string
          updated_at: string
          welcome_intro: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          chapters_count?: number | null
          created_at?: string
          description: string
          difficulty: string
          duration_days: number
          estimated_hours?: string | null
          icon?: string
          id?: string
          is_playable?: boolean
          is_recommended?: boolean
          key_skills?: string[]
          pm_name?: string | null
          pm_role?: string | null
          slug: string
          sort_order?: number
          sponsor_name?: string | null
          sponsor_role?: string | null
          stakeholder_count: number
          stakeholders?: NonNullable<Json>
          title: string
          updated_at?: string
          welcome_intro?: string | null
        }
        Update: {
          category?: string
          chapters_count?: number | null
          created_at?: string
          description?: string
          difficulty?: string
          duration_days?: number
          estimated_hours?: string | null
          icon?: string
          id?: string
          is_playable?: boolean
          is_recommended?: boolean
          key_skills?: string[]
          pm_name?: string | null
          pm_role?: string | null
          slug?: string
          sort_order?: number
          sponsor_name?: string | null
          sponsor_role?: string | null
          stakeholder_count?: number
          stakeholders?: NonNullable<Json>
          title?: string
          updated_at?: string
          welcome_intro?: string | null
        }
        Relationships: []
      }
      raid_items: {
        Row: {
          comments: string | null
          created_at: string
          date_raised: string
          description: string | null
          due_date: string | null
          id: string
          kind: Database["public"]["Enums"]["raid_kind"]
          likelihood: Database["public"]["Enums"]["raid_severity"]
          mitigation: string | null
          owner: string | null
          priority: string
          project_instance_id: string | null
          severity: Database["public"]["Enums"]["raid_severity"]
          status: Database["public"]["Enums"]["raid_status"]
          target_date: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comments?: string | null
          created_at?: string
          date_raised?: string
          description?: string | null
          due_date?: string | null
          id?: string
          kind: Database["public"]["Enums"]["raid_kind"]
          likelihood?: Database["public"]["Enums"]["raid_severity"]
          mitigation?: string | null
          owner?: string | null
          priority?: string
          project_instance_id?: string | null
          severity?: Database["public"]["Enums"]["raid_severity"]
          status?: Database["public"]["Enums"]["raid_status"]
          target_date?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          comments?: string | null
          created_at?: string
          date_raised?: string
          description?: string | null
          due_date?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["raid_kind"]
          likelihood?: Database["public"]["Enums"]["raid_severity"]
          mitigation?: string | null
          owner?: string | null
          priority?: string
          project_instance_id?: string | null
          severity?: Database["public"]["Enums"]["raid_severity"]
          status?: Database["public"]["Enums"]["raid_status"]
          target_date?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "raid_items_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      reflection_entries: {
        Row: {
          answer: string
          created_at: string
          id: string
          phase: number | null
          project_instance_id: string | null
          prompt: string
          tags: string[]
          task_id: string | null
          trigger_kind: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          created_at?: string
          id?: string
          phase?: number | null
          project_instance_id?: string | null
          prompt: string
          tags?: string[]
          task_id?: string | null
          trigger_kind?: string | null
          user_id: string
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          phase?: number | null
          project_instance_id?: string | null
          prompt?: string
          tags?: string[]
          task_id?: string | null
          trigger_kind?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reflection_entries_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reflection_entries_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      signup_allowlist: {
        Row: {
          created_at: string
          email: string
          id: string
          note: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          note?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          note?: string | null
        }
        Relationships: []
      }
      simulation_state: {
        Row: {
          chapter: string
          company: string
          current_day: number
          current_sprint: number
          current_week: number
          health: string
          last_advanced_at: string | null
          next_milestone: string
          performance: NonNullable<Json>
          phase: string
          progress: number
          project_instance_id: string
          project_name: string
          reputation: number
          story_log: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chapter?: string
          company?: string
          current_day?: number
          current_sprint?: number
          current_week?: number
          health?: string
          last_advanced_at?: string | null
          next_milestone?: string
          performance?: NonNullable<Json>
          phase?: string
          progress?: number
          project_instance_id: string
          project_name?: string
          reputation?: number
          story_log?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          chapter?: string
          company?: string
          current_day?: number
          current_sprint?: number
          current_week?: number
          health?: string
          last_advanced_at?: string | null
          next_milestone?: string
          performance?: NonNullable<Json>
          phase?: string
          progress?: number
          project_instance_id?: string
          project_name?: string
          reputation?: number
          story_log?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "simulation_state_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      stakeholder_register_versions: {
        Row: {
          completion_pct: number
          created_at: string
          id: string
          payload: NonNullable<Json>
          register_id: string
          submitted_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          completion_pct?: number
          created_at?: string
          id?: string
          payload: NonNullable<Json>
          register_id: string
          submitted_at?: string
          user_id: string
          version: number
        }
        Update: {
          completion_pct?: number
          created_at?: string
          id?: string
          payload?: NonNullable<Json>
          register_id?: string
          submitted_at?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "stakeholder_register_versions_register_id_fkey"
            columns: ["register_id"]
            isOneToOne: false
            referencedRelation: "stakeholder_registers"
            referencedColumns: ["id"]
          },
        ]
      }
      stakeholder_registers: {
        Row: {
          approval_status: string
          completion_pct: number
          created_at: string
          id: string
          linked_task_id: string | null
          payload: NonNullable<Json>
          project_instance_id: string | null
          sponsor_comment: string | null
          submitted_at: string | null
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          completion_pct?: number
          created_at?: string
          id?: string
          linked_task_id?: string | null
          payload?: NonNullable<Json>
          project_instance_id?: string | null
          sponsor_comment?: string | null
          submitted_at?: string | null
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          approval_status?: string
          completion_pct?: number
          created_at?: string
          id?: string
          linked_task_id?: string | null
          payload?: NonNullable<Json>
          project_instance_id?: string | null
          sponsor_comment?: string | null
          submitted_at?: string | null
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "stakeholder_registers_linked_task_id_fkey"
            columns: ["linked_task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stakeholder_registers_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      stakeholder_relationships: {
        Row: {
          concerns: string[]
          created_at: string
          id: string
          interaction_count: number
          last_interaction: string | null
          notes: string
          project_instance_id: string | null
          role: string
          sentiment: number
          stakeholder_name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          concerns?: string[]
          created_at?: string
          id?: string
          interaction_count?: number
          last_interaction?: string | null
          notes?: string
          project_instance_id?: string | null
          role?: string
          sentiment?: number
          stakeholder_name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          concerns?: string[]
          created_at?: string
          id?: string
          interaction_count?: number
          last_interaction?: string | null
          notes?: string
          project_instance_id?: string | null
          role?: string
          sentiment?: number
          stakeholder_name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stakeholder_relationships_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      status_reports: {
        Row: {
          achievements: string | null
          ai_feedback: Json | null
          ai_score: number | null
          budget_note: string | null
          created_at: string
          decisions_needed: string | null
          evidence_refs: NonNullable<Json>
          id: string
          next_week: string | null
          project_instance_id: string | null
          rag_summary: Database["public"]["Enums"]["rag_status"]
          risks_blockers: string | null
          sim_week: number
          submitted_at: string | null
          updated_at: string
          user_id: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          achievements?: string | null
          ai_feedback?: Json | null
          ai_score?: number | null
          budget_note?: string | null
          created_at?: string
          decisions_needed?: string | null
          evidence_refs?: NonNullable<Json>
          id?: string
          next_week?: string | null
          project_instance_id?: string | null
          rag_summary?: Database["public"]["Enums"]["rag_status"]
          risks_blockers?: string | null
          sim_week?: number
          submitted_at?: string | null
          updated_at?: string
          user_id: string
          week_start: string
        }
        Update: {
          achievements?: string | null
          ai_feedback?: Json | null
          ai_score?: number | null
          budget_note?: string | null
          created_at?: string
          decisions_needed?: string | null
          evidence_refs?: NonNullable<Json>
          id?: string
          next_week?: string | null
          project_instance_id?: string | null
          rag_summary?: Database["public"]["Enums"]["rag_status"]
          risks_blockers?: string | null
          sim_week?: number
          submitted_at?: string | null
          updated_at?: string
          user_id?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "status_reports_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          environment: string
          id: string
          price_id: string
          product_id: string
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id: string
          product_id: string
          status?: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id?: string
          product_id?: string
          status?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      swipe_files: {
        Row: {
          analysis: Json | null
          created_at: string
          id: string
          image_url: string | null
          notes: string | null
          source: string | null
          tags: string[] | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          analysis?: Json | null
          created_at?: string
          id?: string
          image_url?: string | null
          notes?: string | null
          source?: string | null
          tags?: string[] | null
          title: string
          user_id: string
        }
        Update: {
          analysis?: Json | null
          created_at?: string
          id?: string
          image_url?: string | null
          notes?: string | null
          source?: string | null
          tags?: string[] | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          archived_at: string | null
          category: string | null
          completed_at: string | null
          completion_action: string | null
          created_at: string
          depends_on: string[]
          description: string | null
          dismissal_reason: string | null
          dismissed_at: string | null
          due_at: string | null
          feedback: Json | null
          id: string
          impact: NonNullable<Json>
          linked_area: string | null
          linked_module_route: string | null
          linked_stakeholder: string | null
          priority: string
          project_instance_id: string | null
          source: string
          source_ref: string | null
          status: string
          submission: string | null
          submitted_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          category?: string | null
          completed_at?: string | null
          completion_action?: string | null
          created_at?: string
          depends_on?: string[]
          description?: string | null
          dismissal_reason?: string | null
          dismissed_at?: string | null
          due_at?: string | null
          feedback?: Json | null
          id?: string
          impact?: NonNullable<Json>
          linked_area?: string | null
          linked_module_route?: string | null
          linked_stakeholder?: string | null
          priority?: string
          project_instance_id?: string | null
          source?: string
          source_ref?: string | null
          status?: string
          submission?: string | null
          submitted_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          archived_at?: string | null
          category?: string | null
          completed_at?: string | null
          completion_action?: string | null
          created_at?: string
          depends_on?: string[]
          description?: string | null
          dismissal_reason?: string | null
          dismissed_at?: string | null
          due_at?: string | null
          feedback?: Json | null
          id?: string
          impact?: NonNullable<Json>
          linked_area?: string | null
          linked_module_route?: string | null
          linked_stakeholder?: string | null
          priority?: string
          project_instance_id?: string | null
          source?: string
          source_ref?: string | null
          status?: string
          submission?: string | null
          submitted_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      team_dynamics: {
        Row: {
          created_at: string
          id: string
          last_event: string | null
          project_instance_id: string | null
          stakeholder_a: string
          stakeholder_b: string
          tension_score: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_event?: string | null
          project_instance_id?: string | null
          stakeholder_a: string
          stakeholder_b: string
          tension_score?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_event?: string | null
          project_instance_id?: string | null
          stakeholder_a?: string
          stakeholder_b?: string
          tension_score?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_dynamics_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      user_competencies: {
        Row: {
          competency_id: string
          created_at: string
          id: string
          mastered_at: string | null
          project_instance_id: string | null
          status: string
          unlocked_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          competency_id: string
          created_at?: string
          id?: string
          mastered_at?: string | null
          project_instance_id?: string | null
          status?: string
          unlocked_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          competency_id?: string
          created_at?: string
          id?: string
          mastered_at?: string | null
          project_instance_id?: string | null
          status?: string
          unlocked_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_competencies_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      walkthrough_registrations: {
        Row: {
          consent_version: string
          created_at: string
          email: string
          event_contact_consent: boolean
          event_key: string
          id: string
          name: string
          question: string
          role: string
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          consent_version?: string
          created_at?: string
          email: string
          event_contact_consent: boolean
          event_key?: string
          id?: string
          name: string
          question?: string
          role: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          consent_version?: string
          created_at?: string
          email?: string
          event_contact_consent?: boolean
          event_key?: string
          id?: string
          name?: string
          question?: string
          role?: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      workplace_skills: {
        Row: {
          created_at: string
          first_earned_at: string
          id: string
          label: string
          last_practised_at: string
          skill_key: string
          source: string | null
          times_practised: number
          tool_family: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          first_earned_at?: string
          id?: string
          label: string
          last_practised_at?: string
          skill_key: string
          source?: string | null
          times_practised?: number
          tool_family: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          first_earned_at?: string
          id?: string
          label?: string
          last_practised_at?: string
          skill_key?: string
          source?: string | null
          times_practised?: number
          tool_family?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      workstream_rag: {
        Row: {
          area: Database["public"]["Enums"]["workstream_area"]
          id: string
          note: string | null
          project_instance_id: string | null
          rag: Database["public"]["Enums"]["rag_status"]
          trend: string
          updated_at: string
          updated_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          area: Database["public"]["Enums"]["workstream_area"]
          id?: string
          note?: string | null
          project_instance_id?: string | null
          rag?: Database["public"]["Enums"]["rag_status"]
          trend?: string
          updated_at?: string
          updated_by?: string | null
          user_id: string
        }
        Update: {
          area?: Database["public"]["Enums"]["workstream_area"]
          id?: string
          note?: string | null
          project_instance_id?: string | null
          rag?: Database["public"]["Enums"]["rag_status"]
          trend?: string
          updated_at?: string
          updated_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workstream_rag_project_instance_id_fkey"
            columns: ["project_instance_id"]
            isOneToOne: false
            referencedRelation: "project_instances"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      active_project_instance_id: { Args: { uid: string }; Returns: string }
      gen_referral_code: { Args: Record<PropertyKey, never>; Returns: string }
      has_active_subscription: { Args: { user_uuid: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_email_allowed: { Args: { _email: string }; Returns: boolean }
      referral_stats: { Args: { code: string }; Returns: number }
    }
    Enums: {
      app_role: "admin" | "beta_tester"
      budget_kind: "planned" | "actual" | "invoice" | "forecast"
      cr_risk: "low" | "medium" | "high"
      cr_status: "draft" | "submitted" | "approved" | "rejected"
      gate_phase:
        | "initiation"
        | "planning"
        | "execution"
        | "closure"
        | "monitoring"
        | "go-live"
      gate_status: "locked" | "open" | "passed" | "failed"
      meeting_kind: "standup" | "steering" | "vendor" | "retro"
      rag_status: "green" | "amber" | "red"
      raid_kind: "risk" | "assumption" | "issue" | "dependency"
      raid_severity: "low" | "medium" | "high" | "critical"
      raid_status: "open" | "mitigating" | "closed"
      workstream_area:
        | "scope"
        | "schedule"
        | "budget"
        | "quality"
        | "resources"
        | "stakeholders"
        | "risks"
        | "benefits"
        | "overall"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "beta_tester"],
      budget_kind: ["planned", "actual", "invoice", "forecast"],
      cr_risk: ["low", "medium", "high"],
      cr_status: ["draft", "submitted", "approved", "rejected"],
      gate_phase: [
        "initiation",
        "planning",
        "execution",
        "closure",
        "monitoring",
        "go-live",
      ],
      gate_status: ["locked", "open", "passed", "failed"],
      meeting_kind: ["standup", "steering", "vendor", "retro"],
      rag_status: ["green", "amber", "red"],
      raid_kind: ["risk", "assumption", "issue", "dependency"],
      raid_severity: ["low", "medium", "high", "critical"],
      raid_status: ["open", "mitigating", "closed"],
      workstream_area: [
        "scope",
        "schedule",
        "budget",
        "quality",
        "resources",
        "stakeholders",
        "risks",
        "benefits",
        "overall",
      ],
    },
  },
} as const
