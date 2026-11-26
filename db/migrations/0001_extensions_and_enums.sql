-- Juris Phase 1: extensions and enum types.
-- Run in the Supabase SQL editor in numeric order.

create schema if not exists extensions;
create extension if not exists vector with schema extensions;

do $$ begin
  create type public.user_role as enum ('owner', 'lawyer', 'pupil');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.user_status as enum ('invited', 'active', 'deactivated');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.firm_plan as enum ('trial', 'solo', 'firm');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.matter_type as enum ('criminal', 'civil', 'commercial', 'land', 'family', 'other');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.matter_side as enum ('defend', 'prosecute', 'claimant', 'respondent');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.matter_status as enum ('draft', 'active', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.criminal_law_regime as enum (
    'criminal_code', 'penal_code', 'other_state_code', 'not_applicable'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.document_status as enum ('uploading', 'extracting', 'ready', 'failed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.authority_kind as enum ('statute', 'case', 'rule', 'regulation');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.authority_scope as enum ('domestic', 'foreign_persuasive');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.authority_source as enum ('sample', 'licensed', 'scraped');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.verification_status as enum ('verified', 'unverified', 'not_found');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.confidence_label as enum ('strong', 'moderate', 'weak');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.draft_source as enum ('ai', 'manual');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.ai_feature as enum (
    'snapshot', 'strategy', 'draft', 'citation_check', 'opposing_counsel', 'deadline_extract'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.generation_status as enum ('queued', 'running', 'succeeded', 'failed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.deadline_status as enum ('open', 'done', 'missed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.reading_kind as enum ('book', 'journal', 'commentary');
exception when duplicate_object then null; end $$;
