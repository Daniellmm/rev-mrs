import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_shop_items_kind" AS ENUM('book', 'course', 'series');
  CREATE TYPE "public"."enum_shop_items_cover" AS ENUM('ember', 'paper', 'graphite', 'flare', 'linen');
  CREATE TYPE "public"."enum_shop_items_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__shop_items_v_version_kind" AS ENUM('book', 'course', 'series');
  CREATE TYPE "public"."enum__shop_items_v_version_cover" AS ENUM('ember', 'paper', 'graphite', 'flare', 'linen');
  CREATE TYPE "public"."enum__shop_items_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_event_programmes_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__event_programmes_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_event_dates_startsat_tz" AS ENUM('Africa/Lagos');
  CREATE TYPE "public"."enum_event_dates_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__event_dates_v_version_startsat_tz" AS ENUM('Africa/Lagos');
  CREATE TYPE "public"."enum__event_dates_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_video_edits_frame" AS ENUM('still-1', 'still-2', 'still-3', 'custom');
  CREATE TYPE "public"."enum_video_edits_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__video_edits_v_version_frame" AS ENUM('still-1', 'still-2', 'still-3', 'custom');
  CREATE TYPE "public"."enum__video_edits_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_audio_messages_recordedat_tz" AS ENUM('Africa/Lagos');
  CREATE TYPE "public"."enum_audio_messages_cover" AS ENUM('ember', 'paper', 'graphite', 'flare', 'linen');
  CREATE TYPE "public"."enum_audio_messages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__audio_messages_v_version_recordedat_tz" AS ENUM('Africa/Lagos');
  CREATE TYPE "public"."enum__audio_messages_v_version_cover" AS ENUM('ember', 'paper', 'graphite', 'flare', 'linen');
  CREATE TYPE "public"."enum__audio_messages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editor');
  CREATE TYPE "public"."enum_home_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__home_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_about_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__about_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_contact_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__contact_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_events_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__events_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_shop_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__shop_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_media_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__media_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_site_settings_socials_platform" AS ENUM('instagram', 'youtube', 'facebook', 'x', 'tiktok');
  CREATE TYPE "public"."enum_site_settings_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__site_settings_v_version_socials_platform" AS ENUM('instagram', 'youtube', 'facebook', 'x', 'tiktok');
  CREATE TYPE "public"."enum__site_settings_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_word_for_today_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__word_for_today_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "shop_items_blocks_store" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"detail" varchar,
  	"href" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "shop_items_blocks_whatsapp" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"detail" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "shop_items_blocks_email" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"detail" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "shop_items_formats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"price_ngn" numeric,
  	"price_usd" numeric,
  	"note" varchar
  );
  
  CREATE TABLE "shop_items_details" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "shop_items" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum_shop_items_kind" DEFAULT 'book',
  	"slug" varchar,
  	"heading" varchar,
  	"title" varchar,
  	"blurb" varchar,
  	"year" numeric,
  	"meta" varchar,
  	"cover" "enum_shop_items_cover",
  	"image_id" integer,
  	"mockup_id" integer,
  	"description" varchar,
  	"contents" varchar,
  	"excerpt" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_shop_items_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_shop_items_v_blocks_store" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"detail" varchar,
  	"href" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_shop_items_v_blocks_whatsapp" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"detail" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_shop_items_v_blocks_email" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"detail" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_shop_items_v_version_formats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"price_ngn" numeric,
  	"price_usd" numeric,
  	"note" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_shop_items_v_version_details" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_shop_items_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_kind" "enum__shop_items_v_version_kind" DEFAULT 'book',
  	"version_slug" varchar,
  	"version_heading" varchar,
  	"version_title" varchar,
  	"version_blurb" varchar,
  	"version_year" numeric,
  	"version_meta" varchar,
  	"version_cover" "enum__shop_items_v_version_cover",
  	"version_image_id" integer,
  	"version_mockup_id" integer,
  	"version_description" varchar,
  	"version_contents" varchar,
  	"version_excerpt" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__shop_items_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "event_programmes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"slug" varchar,
  	"heading" varchar,
  	"title" varchar,
  	"short" varchar,
  	"blurb" varchar,
  	"image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_event_programmes_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_event_programmes_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_slug" varchar,
  	"version_heading" varchar,
  	"version_title" varchar,
  	"version_short" varchar,
  	"version_blurb" varchar,
  	"version_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__event_programmes_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "event_dates" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"starts_at" timestamp(3) with time zone,
  	"startsat_tz" "enum_event_dates_startsat_tz" DEFAULT 'Africa/Lagos',
  	"location" varchar,
  	"image_id" integer,
  	"programme_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_event_dates_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_event_dates_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_starts_at" timestamp(3) with time zone,
  	"version_startsat_tz" "enum__event_dates_v_version_startsat_tz" DEFAULT 'Africa/Lagos',
  	"version_location" varchar,
  	"version_image_id" integer,
  	"version_programme_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__event_dates_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "images" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar
  );
  
  CREATE TABLE "video_edits" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"youtube_id" varchar,
  	"title" varchar,
  	"heading" varchar,
  	"summary" varchar,
  	"frame" "enum_video_edits_frame",
  	"custom_image_id" integer,
  	"preview_start" numeric,
  	"hidden" boolean,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_video_edits_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_video_edits_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_youtube_id" varchar,
  	"version_title" varchar,
  	"version_heading" varchar,
  	"version_summary" varchar,
  	"version_frame" "enum__video_edits_v_version_frame",
  	"version_custom_image_id" integer,
  	"version_preview_start" numeric,
  	"version_hidden" boolean,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__video_edits_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "audio_messages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"heading" varchar,
  	"recorded_at" timestamp(3) with time zone,
  	"recordedat_tz" "enum_audio_messages_recordedat_tz" DEFAULT 'Africa/Lagos',
  	"cover" "enum_audio_messages_cover",
  	"duration" numeric,
  	"placeholder" boolean,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_audio_messages_status" DEFAULT 'draft',
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "_audio_messages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_heading" varchar,
  	"version_recorded_at" timestamp(3) with time zone,
  	"version_recordedat_tz" "enum__audio_messages_v_version_recordedat_tz" DEFAULT 'Africa/Lagos',
  	"version_cover" "enum__audio_messages_v_version_cover",
  	"version_duration" numeric,
  	"version_placeholder" boolean,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__audio_messages_v_version_status" DEFAULT 'draft',
  	"version_url" varchar,
  	"version_thumbnail_u_r_l" varchar,
  	"version_filename" varchar,
  	"version_mime_type" varchar,
  	"version_filesize" numeric,
  	"version_width" numeric,
  	"version_height" numeric,
  	"version_focal_x" numeric,
  	"version_focal_y" numeric,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" "enum_users_role" DEFAULT 'editor' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"shop_items_id" integer,
  	"event_programmes_id" integer,
  	"event_dates_id" integer,
  	"images_id" integer,
  	"video_edits_id" integer,
  	"audio_messages_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "home_meet_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" numeric,
  	"suffix" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "home_blocks_book" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"item_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_video_series" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"blurb" varchar,
  	"image_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "home" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_label" varchar,
  	"hero_tagline" varchar,
  	"hero_portrait_id" integer,
  	"meet_side_label" varchar,
  	"meet_label" varchar,
  	"meet_heading" varchar,
  	"meet_paragraphs" varchar,
  	"meet_portrait_id" integer,
  	"teachings_label" varchar,
  	"teachings_heading" varchar,
  	"teachings_intro" varchar,
  	"mission_words" varchar,
  	"mission_quote" varchar,
  	"newsletter_heading" varchar,
  	"newsletter_text" varchar,
  	"social_label" varchar,
  	"social_heading" varchar,
  	"social_text" varchar,
  	"_status" "enum_home_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "home_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"images_id" integer
  );
  
  CREATE TABLE "_home_v_version_meet_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" numeric,
  	"suffix" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_book" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"item_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_video_series" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"blurb" varchar,
  	"image_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_hero_label" varchar,
  	"version_hero_tagline" varchar,
  	"version_hero_portrait_id" integer,
  	"version_meet_side_label" varchar,
  	"version_meet_label" varchar,
  	"version_meet_heading" varchar,
  	"version_meet_paragraphs" varchar,
  	"version_meet_portrait_id" integer,
  	"version_teachings_label" varchar,
  	"version_teachings_heading" varchar,
  	"version_teachings_intro" varchar,
  	"version_mission_words" varchar,
  	"version_mission_quote" varchar,
  	"version_newsletter_heading" varchar,
  	"version_newsletter_text" varchar,
  	"version_social_label" varchar,
  	"version_social_heading" varchar,
  	"version_social_text" varchar,
  	"version__status" "enum__home_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_home_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"images_id" integer
  );
  
  CREATE TABLE "about_journey_milestones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"year" numeric,
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "about" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_portrait_id" integer,
  	"hero_line" varchar,
  	"story_side_label" varchar,
  	"story_heading" varchar,
  	"story_paragraphs" varchar,
  	"story_portrait_id" integer,
  	"quote" varchar,
  	"journey_label" varchar,
  	"journey_heading" varchar,
  	"books_label" varchar,
  	"books_heading" varchar,
  	"closing_heading" varchar,
  	"_status" "enum_about_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "about_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"images_id" integer
  );
  
  CREATE TABLE "_about_v_version_journey_milestones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"year" numeric,
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_about_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_hero_portrait_id" integer,
  	"version_hero_line" varchar,
  	"version_story_side_label" varchar,
  	"version_story_heading" varchar,
  	"version_story_paragraphs" varchar,
  	"version_story_portrait_id" integer,
  	"version_quote" varchar,
  	"version_journey_label" varchar,
  	"version_journey_heading" varchar,
  	"version_books_label" varchar,
  	"version_books_heading" varchar,
  	"version_closing_heading" varchar,
  	"version__status" "enum__about_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_about_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"images_id" integer
  );
  
  CREATE TABLE "contact_topics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"blurb" varchar,
  	"subject" varchar,
  	"message" varchar,
  	"link_label" varchar,
  	"link_href" varchar
  );
  
  CREATE TABLE "contact" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_label" varchar,
  	"hero_title" varchar,
  	"hero_intro" varchar,
  	"defaults_email_subject" varchar,
  	"defaults_whatsapp_message" varchar,
  	"topics_label" varchar,
  	"topics_heading" varchar,
  	"topics_intro" varchar,
  	"visit_label" varchar,
  	"visit_heading" varchar,
  	"visit_intro" varchar,
  	"follow_label" varchar,
  	"follow_heading" varchar,
  	"follow_intro" varchar,
  	"_status" "enum_contact_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_contact_v_version_topics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"blurb" varchar,
  	"subject" varchar,
  	"message" varchar,
  	"link_label" varchar,
  	"link_href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_contact_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_hero_label" varchar,
  	"version_hero_title" varchar,
  	"version_hero_intro" varchar,
  	"version_defaults_email_subject" varchar,
  	"version_defaults_whatsapp_message" varchar,
  	"version_topics_label" varchar,
  	"version_topics_heading" varchar,
  	"version_topics_intro" varchar,
  	"version_visit_label" varchar,
  	"version_visit_heading" varchar,
  	"version_visit_intro" varchar,
  	"version_follow_label" varchar,
  	"version_follow_heading" varchar,
  	"version_follow_intro" varchar,
  	"version__status" "enum__contact_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "events_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"intro" varchar,
  	"coming_soon" varchar,
  	"programme_coming_soon" varchar,
  	"_status" "enum_events_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "events_page_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"images_id" integer
  );
  
  CREATE TABLE "_events_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_title" varchar,
  	"version_intro" varchar,
  	"version_coming_soon" varchar,
  	"version_programme_coming_soon" varchar,
  	"version__status" "enum__events_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_events_page_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"images_id" integer
  );
  
  CREATE TABLE "shop_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"featured_item_id" integer,
  	"featured_label" varchar,
  	"books_label" varchar,
  	"books_heading" varchar,
  	"resources_heading" varchar,
  	"resources_courses" varchar,
  	"resources_series" varchar,
  	"closing_heading" varchar,
  	"closing_text" varchar,
  	"closing_subject" varchar,
  	"notice" varchar,
  	"_status" "enum_shop_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_shop_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_title" varchar,
  	"version_description" varchar,
  	"version_featured_item_id" integer,
  	"version_featured_label" varchar,
  	"version_books_label" varchar,
  	"version_books_heading" varchar,
  	"version_resources_heading" varchar,
  	"version_resources_courses" varchar,
  	"version_resources_series" varchar,
  	"version_closing_heading" varchar,
  	"version_closing_text" varchar,
  	"version_closing_subject" varchar,
  	"version_notice" varchar,
  	"version__status" "enum__shop_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "media_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"fallback_heading" varchar,
  	"subscribe_heading" varchar,
  	"subscribe_text" varchar,
  	"_status" "enum_media_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_media_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_title" varchar,
  	"version_description" varchar,
  	"version_fallback_heading" varchar,
  	"version_subscribe_heading" varchar,
  	"version_subscribe_text" varchar,
  	"version__status" "enum__media_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "site_settings_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"platform" "enum_site_settings_socials_platform",
  	"handle" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"full_name_title" varchar,
  	"full_name_first" varchar,
  	"full_name_last" varchar,
  	"description" varchar,
  	"phone" varchar,
  	"email" varchar,
  	"office_name" varchar,
  	"office_address" varchar,
  	"office_map_query" varchar,
  	"office_place_id" varchar,
  	"give_href" varchar,
  	"scripture_text" varchar,
  	"scripture_reference" varchar,
  	"footer_line" varchar,
  	"_status" "enum_site_settings_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_site_settings_v_version_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"platform" "enum__site_settings_v_version_socials_platform",
  	"handle" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_settings_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_full_name_title" varchar,
  	"version_full_name_first" varchar,
  	"version_full_name_last" varchar,
  	"version_description" varchar,
  	"version_phone" varchar,
  	"version_email" varchar,
  	"version_office_name" varchar,
  	"version_office_address" varchar,
  	"version_office_map_query" varchar,
  	"version_office_place_id" varchar,
  	"version_give_href" varchar,
  	"version_scripture_text" varchar,
  	"version_scripture_reference" varchar,
  	"version_footer_line" varchar,
  	"version__status" "enum__site_settings_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "word_for_today" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"date" timestamp(3) with time zone,
  	"excerpt" varchar,
  	"image_id" integer,
  	"href" varchar,
  	"_status" "enum_word_for_today_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_word_for_today_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_title" varchar,
  	"version_date" timestamp(3) with time zone,
  	"version_excerpt" varchar,
  	"version_image_id" integer,
  	"version_href" varchar,
  	"version__status" "enum__word_for_today_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "shop_items_blocks_store" ADD CONSTRAINT "shop_items_blocks_store_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_items_blocks_whatsapp" ADD CONSTRAINT "shop_items_blocks_whatsapp_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_items_blocks_email" ADD CONSTRAINT "shop_items_blocks_email_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_items_formats" ADD CONSTRAINT "shop_items_formats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_items_details" ADD CONSTRAINT "shop_items_details_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_items" ADD CONSTRAINT "shop_items_image_id_images_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "shop_items" ADD CONSTRAINT "shop_items_mockup_id_images_id_fk" FOREIGN KEY ("mockup_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_shop_items_v_blocks_store" ADD CONSTRAINT "_shop_items_v_blocks_store_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_shop_items_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_shop_items_v_blocks_whatsapp" ADD CONSTRAINT "_shop_items_v_blocks_whatsapp_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_shop_items_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_shop_items_v_blocks_email" ADD CONSTRAINT "_shop_items_v_blocks_email_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_shop_items_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_shop_items_v_version_formats" ADD CONSTRAINT "_shop_items_v_version_formats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_shop_items_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_shop_items_v_version_details" ADD CONSTRAINT "_shop_items_v_version_details_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_shop_items_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_shop_items_v" ADD CONSTRAINT "_shop_items_v_parent_id_shop_items_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."shop_items"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_shop_items_v" ADD CONSTRAINT "_shop_items_v_version_image_id_images_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_shop_items_v" ADD CONSTRAINT "_shop_items_v_version_mockup_id_images_id_fk" FOREIGN KEY ("version_mockup_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_programmes" ADD CONSTRAINT "event_programmes_image_id_images_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_event_programmes_v" ADD CONSTRAINT "_event_programmes_v_parent_id_event_programmes_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."event_programmes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_event_programmes_v" ADD CONSTRAINT "_event_programmes_v_version_image_id_images_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_dates" ADD CONSTRAINT "event_dates_image_id_images_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_dates" ADD CONSTRAINT "event_dates_programme_id_event_programmes_id_fk" FOREIGN KEY ("programme_id") REFERENCES "public"."event_programmes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_event_dates_v" ADD CONSTRAINT "_event_dates_v_parent_id_event_dates_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."event_dates"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_event_dates_v" ADD CONSTRAINT "_event_dates_v_version_image_id_images_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_event_dates_v" ADD CONSTRAINT "_event_dates_v_version_programme_id_event_programmes_id_fk" FOREIGN KEY ("version_programme_id") REFERENCES "public"."event_programmes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "video_edits" ADD CONSTRAINT "video_edits_custom_image_id_images_id_fk" FOREIGN KEY ("custom_image_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_video_edits_v" ADD CONSTRAINT "_video_edits_v_parent_id_video_edits_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."video_edits"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_video_edits_v" ADD CONSTRAINT "_video_edits_v_version_custom_image_id_images_id_fk" FOREIGN KEY ("version_custom_image_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_audio_messages_v" ADD CONSTRAINT "_audio_messages_v_parent_id_audio_messages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."audio_messages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_shop_items_fk" FOREIGN KEY ("shop_items_id") REFERENCES "public"."shop_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_event_programmes_fk" FOREIGN KEY ("event_programmes_id") REFERENCES "public"."event_programmes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_event_dates_fk" FOREIGN KEY ("event_dates_id") REFERENCES "public"."event_dates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_images_fk" FOREIGN KEY ("images_id") REFERENCES "public"."images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_video_edits_fk" FOREIGN KEY ("video_edits_id") REFERENCES "public"."video_edits"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_audio_messages_fk" FOREIGN KEY ("audio_messages_id") REFERENCES "public"."audio_messages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_meet_stats" ADD CONSTRAINT "home_meet_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_book" ADD CONSTRAINT "home_blocks_book_item_id_shop_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."shop_items"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_book" ADD CONSTRAINT "home_blocks_book_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_video_series" ADD CONSTRAINT "home_blocks_video_series_image_id_images_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_video_series" ADD CONSTRAINT "home_blocks_video_series_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_hero_portrait_id_images_id_fk" FOREIGN KEY ("hero_portrait_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_meet_portrait_id_images_id_fk" FOREIGN KEY ("meet_portrait_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_images_fk" FOREIGN KEY ("images_id") REFERENCES "public"."images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_version_meet_stats" ADD CONSTRAINT "_home_v_version_meet_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_book" ADD CONSTRAINT "_home_v_blocks_book_item_id_shop_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."shop_items"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_book" ADD CONSTRAINT "_home_v_blocks_book_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_video_series" ADD CONSTRAINT "_home_v_blocks_video_series_image_id_images_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_video_series" ADD CONSTRAINT "_home_v_blocks_video_series_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v" ADD CONSTRAINT "_home_v_version_hero_portrait_id_images_id_fk" FOREIGN KEY ("version_hero_portrait_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v" ADD CONSTRAINT "_home_v_version_meet_portrait_id_images_id_fk" FOREIGN KEY ("version_meet_portrait_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_images_fk" FOREIGN KEY ("images_id") REFERENCES "public"."images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_journey_milestones" ADD CONSTRAINT "about_journey_milestones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about" ADD CONSTRAINT "about_hero_portrait_id_images_id_fk" FOREIGN KEY ("hero_portrait_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about" ADD CONSTRAINT "about_story_portrait_id_images_id_fk" FOREIGN KEY ("story_portrait_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_rels" ADD CONSTRAINT "about_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_rels" ADD CONSTRAINT "about_rels_images_fk" FOREIGN KEY ("images_id") REFERENCES "public"."images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_version_journey_milestones" ADD CONSTRAINT "_about_v_version_journey_milestones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v" ADD CONSTRAINT "_about_v_version_hero_portrait_id_images_id_fk" FOREIGN KEY ("version_hero_portrait_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_about_v" ADD CONSTRAINT "_about_v_version_story_portrait_id_images_id_fk" FOREIGN KEY ("version_story_portrait_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_about_v_rels" ADD CONSTRAINT "_about_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_rels" ADD CONSTRAINT "_about_v_rels_images_fk" FOREIGN KEY ("images_id") REFERENCES "public"."images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "contact_topics_items" ADD CONSTRAINT "contact_topics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_contact_v_version_topics_items" ADD CONSTRAINT "_contact_v_version_topics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_contact_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_page_rels" ADD CONSTRAINT "events_page_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."events_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_page_rels" ADD CONSTRAINT "events_page_rels_images_fk" FOREIGN KEY ("images_id") REFERENCES "public"."images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_page_v_rels" ADD CONSTRAINT "_events_page_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_events_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_page_v_rels" ADD CONSTRAINT "_events_page_v_rels_images_fk" FOREIGN KEY ("images_id") REFERENCES "public"."images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_page" ADD CONSTRAINT "shop_page_featured_item_id_shop_items_id_fk" FOREIGN KEY ("featured_item_id") REFERENCES "public"."shop_items"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_shop_page_v" ADD CONSTRAINT "_shop_page_v_version_featured_item_id_shop_items_id_fk" FOREIGN KEY ("version_featured_item_id") REFERENCES "public"."shop_items"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings_socials" ADD CONSTRAINT "site_settings_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_socials" ADD CONSTRAINT "_site_settings_v_version_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "word_for_today" ADD CONSTRAINT "word_for_today_image_id_images_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_word_for_today_v" ADD CONSTRAINT "_word_for_today_v_version_image_id_images_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "shop_items_blocks_store_order_idx" ON "shop_items_blocks_store" USING btree ("_order");
  CREATE INDEX "shop_items_blocks_store_parent_id_idx" ON "shop_items_blocks_store" USING btree ("_parent_id");
  CREATE INDEX "shop_items_blocks_store_path_idx" ON "shop_items_blocks_store" USING btree ("_path");
  CREATE INDEX "shop_items_blocks_whatsapp_order_idx" ON "shop_items_blocks_whatsapp" USING btree ("_order");
  CREATE INDEX "shop_items_blocks_whatsapp_parent_id_idx" ON "shop_items_blocks_whatsapp" USING btree ("_parent_id");
  CREATE INDEX "shop_items_blocks_whatsapp_path_idx" ON "shop_items_blocks_whatsapp" USING btree ("_path");
  CREATE INDEX "shop_items_blocks_email_order_idx" ON "shop_items_blocks_email" USING btree ("_order");
  CREATE INDEX "shop_items_blocks_email_parent_id_idx" ON "shop_items_blocks_email" USING btree ("_parent_id");
  CREATE INDEX "shop_items_blocks_email_path_idx" ON "shop_items_blocks_email" USING btree ("_path");
  CREATE INDEX "shop_items_formats_order_idx" ON "shop_items_formats" USING btree ("_order");
  CREATE INDEX "shop_items_formats_parent_id_idx" ON "shop_items_formats" USING btree ("_parent_id");
  CREATE INDEX "shop_items_details_order_idx" ON "shop_items_details" USING btree ("_order");
  CREATE INDEX "shop_items_details_parent_id_idx" ON "shop_items_details" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "shop_items_slug_idx" ON "shop_items" USING btree ("slug");
  CREATE INDEX "shop_items_image_idx" ON "shop_items" USING btree ("image_id");
  CREATE INDEX "shop_items_mockup_idx" ON "shop_items" USING btree ("mockup_id");
  CREATE INDEX "shop_items_updated_at_idx" ON "shop_items" USING btree ("updated_at");
  CREATE INDEX "shop_items_created_at_idx" ON "shop_items" USING btree ("created_at");
  CREATE INDEX "shop_items__status_idx" ON "shop_items" USING btree ("_status");
  CREATE INDEX "_shop_items_v_blocks_store_order_idx" ON "_shop_items_v_blocks_store" USING btree ("_order");
  CREATE INDEX "_shop_items_v_blocks_store_parent_id_idx" ON "_shop_items_v_blocks_store" USING btree ("_parent_id");
  CREATE INDEX "_shop_items_v_blocks_store_path_idx" ON "_shop_items_v_blocks_store" USING btree ("_path");
  CREATE INDEX "_shop_items_v_blocks_whatsapp_order_idx" ON "_shop_items_v_blocks_whatsapp" USING btree ("_order");
  CREATE INDEX "_shop_items_v_blocks_whatsapp_parent_id_idx" ON "_shop_items_v_blocks_whatsapp" USING btree ("_parent_id");
  CREATE INDEX "_shop_items_v_blocks_whatsapp_path_idx" ON "_shop_items_v_blocks_whatsapp" USING btree ("_path");
  CREATE INDEX "_shop_items_v_blocks_email_order_idx" ON "_shop_items_v_blocks_email" USING btree ("_order");
  CREATE INDEX "_shop_items_v_blocks_email_parent_id_idx" ON "_shop_items_v_blocks_email" USING btree ("_parent_id");
  CREATE INDEX "_shop_items_v_blocks_email_path_idx" ON "_shop_items_v_blocks_email" USING btree ("_path");
  CREATE INDEX "_shop_items_v_version_formats_order_idx" ON "_shop_items_v_version_formats" USING btree ("_order");
  CREATE INDEX "_shop_items_v_version_formats_parent_id_idx" ON "_shop_items_v_version_formats" USING btree ("_parent_id");
  CREATE INDEX "_shop_items_v_version_details_order_idx" ON "_shop_items_v_version_details" USING btree ("_order");
  CREATE INDEX "_shop_items_v_version_details_parent_id_idx" ON "_shop_items_v_version_details" USING btree ("_parent_id");
  CREATE INDEX "_shop_items_v_parent_idx" ON "_shop_items_v" USING btree ("parent_id");
  CREATE INDEX "_shop_items_v_version_version_slug_idx" ON "_shop_items_v" USING btree ("version_slug");
  CREATE INDEX "_shop_items_v_version_version_image_idx" ON "_shop_items_v" USING btree ("version_image_id");
  CREATE INDEX "_shop_items_v_version_version_mockup_idx" ON "_shop_items_v" USING btree ("version_mockup_id");
  CREATE INDEX "_shop_items_v_version_version_updated_at_idx" ON "_shop_items_v" USING btree ("version_updated_at");
  CREATE INDEX "_shop_items_v_version_version_created_at_idx" ON "_shop_items_v" USING btree ("version_created_at");
  CREATE INDEX "_shop_items_v_version_version__status_idx" ON "_shop_items_v" USING btree ("version__status");
  CREATE INDEX "_shop_items_v_created_at_idx" ON "_shop_items_v" USING btree ("created_at");
  CREATE INDEX "_shop_items_v_updated_at_idx" ON "_shop_items_v" USING btree ("updated_at");
  CREATE INDEX "_shop_items_v_latest_idx" ON "_shop_items_v" USING btree ("latest");
  CREATE INDEX "event_programmes__order_idx" ON "event_programmes" USING btree ("_order");
  CREATE UNIQUE INDEX "event_programmes_slug_idx" ON "event_programmes" USING btree ("slug");
  CREATE INDEX "event_programmes_image_idx" ON "event_programmes" USING btree ("image_id");
  CREATE INDEX "event_programmes_updated_at_idx" ON "event_programmes" USING btree ("updated_at");
  CREATE INDEX "event_programmes_created_at_idx" ON "event_programmes" USING btree ("created_at");
  CREATE INDEX "event_programmes__status_idx" ON "event_programmes" USING btree ("_status");
  CREATE INDEX "_event_programmes_v_parent_idx" ON "_event_programmes_v" USING btree ("parent_id");
  CREATE INDEX "_event_programmes_v_version_version__order_idx" ON "_event_programmes_v" USING btree ("version__order");
  CREATE INDEX "_event_programmes_v_version_version_slug_idx" ON "_event_programmes_v" USING btree ("version_slug");
  CREATE INDEX "_event_programmes_v_version_version_image_idx" ON "_event_programmes_v" USING btree ("version_image_id");
  CREATE INDEX "_event_programmes_v_version_version_updated_at_idx" ON "_event_programmes_v" USING btree ("version_updated_at");
  CREATE INDEX "_event_programmes_v_version_version_created_at_idx" ON "_event_programmes_v" USING btree ("version_created_at");
  CREATE INDEX "_event_programmes_v_version_version__status_idx" ON "_event_programmes_v" USING btree ("version__status");
  CREATE INDEX "_event_programmes_v_created_at_idx" ON "_event_programmes_v" USING btree ("created_at");
  CREATE INDEX "_event_programmes_v_updated_at_idx" ON "_event_programmes_v" USING btree ("updated_at");
  CREATE INDEX "_event_programmes_v_latest_idx" ON "_event_programmes_v" USING btree ("latest");
  CREATE INDEX "event_dates_image_idx" ON "event_dates" USING btree ("image_id");
  CREATE INDEX "event_dates_programme_idx" ON "event_dates" USING btree ("programme_id");
  CREATE INDEX "event_dates_updated_at_idx" ON "event_dates" USING btree ("updated_at");
  CREATE INDEX "event_dates_created_at_idx" ON "event_dates" USING btree ("created_at");
  CREATE INDEX "event_dates__status_idx" ON "event_dates" USING btree ("_status");
  CREATE INDEX "_event_dates_v_parent_idx" ON "_event_dates_v" USING btree ("parent_id");
  CREATE INDEX "_event_dates_v_version_version_image_idx" ON "_event_dates_v" USING btree ("version_image_id");
  CREATE INDEX "_event_dates_v_version_version_programme_idx" ON "_event_dates_v" USING btree ("version_programme_id");
  CREATE INDEX "_event_dates_v_version_version_updated_at_idx" ON "_event_dates_v" USING btree ("version_updated_at");
  CREATE INDEX "_event_dates_v_version_version_created_at_idx" ON "_event_dates_v" USING btree ("version_created_at");
  CREATE INDEX "_event_dates_v_version_version__status_idx" ON "_event_dates_v" USING btree ("version__status");
  CREATE INDEX "_event_dates_v_created_at_idx" ON "_event_dates_v" USING btree ("created_at");
  CREATE INDEX "_event_dates_v_updated_at_idx" ON "_event_dates_v" USING btree ("updated_at");
  CREATE INDEX "_event_dates_v_latest_idx" ON "_event_dates_v" USING btree ("latest");
  CREATE INDEX "images_updated_at_idx" ON "images" USING btree ("updated_at");
  CREATE INDEX "images_created_at_idx" ON "images" USING btree ("created_at");
  CREATE UNIQUE INDEX "images_filename_idx" ON "images" USING btree ("filename");
  CREATE INDEX "images_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "images" USING btree ("sizes_thumbnail_filename");
  CREATE UNIQUE INDEX "video_edits_youtube_id_idx" ON "video_edits" USING btree ("youtube_id");
  CREATE INDEX "video_edits_custom_image_idx" ON "video_edits" USING btree ("custom_image_id");
  CREATE INDEX "video_edits_updated_at_idx" ON "video_edits" USING btree ("updated_at");
  CREATE INDEX "video_edits_created_at_idx" ON "video_edits" USING btree ("created_at");
  CREATE INDEX "video_edits__status_idx" ON "video_edits" USING btree ("_status");
  CREATE INDEX "_video_edits_v_parent_idx" ON "_video_edits_v" USING btree ("parent_id");
  CREATE INDEX "_video_edits_v_version_version_youtube_id_idx" ON "_video_edits_v" USING btree ("version_youtube_id");
  CREATE INDEX "_video_edits_v_version_version_custom_image_idx" ON "_video_edits_v" USING btree ("version_custom_image_id");
  CREATE INDEX "_video_edits_v_version_version_updated_at_idx" ON "_video_edits_v" USING btree ("version_updated_at");
  CREATE INDEX "_video_edits_v_version_version_created_at_idx" ON "_video_edits_v" USING btree ("version_created_at");
  CREATE INDEX "_video_edits_v_version_version__status_idx" ON "_video_edits_v" USING btree ("version__status");
  CREATE INDEX "_video_edits_v_created_at_idx" ON "_video_edits_v" USING btree ("created_at");
  CREATE INDEX "_video_edits_v_updated_at_idx" ON "_video_edits_v" USING btree ("updated_at");
  CREATE INDEX "_video_edits_v_latest_idx" ON "_video_edits_v" USING btree ("latest");
  CREATE INDEX "audio_messages_updated_at_idx" ON "audio_messages" USING btree ("updated_at");
  CREATE INDEX "audio_messages_created_at_idx" ON "audio_messages" USING btree ("created_at");
  CREATE INDEX "audio_messages__status_idx" ON "audio_messages" USING btree ("_status");
  CREATE UNIQUE INDEX "audio_messages_filename_idx" ON "audio_messages" USING btree ("filename");
  CREATE INDEX "_audio_messages_v_parent_idx" ON "_audio_messages_v" USING btree ("parent_id");
  CREATE INDEX "_audio_messages_v_version_version_updated_at_idx" ON "_audio_messages_v" USING btree ("version_updated_at");
  CREATE INDEX "_audio_messages_v_version_version_created_at_idx" ON "_audio_messages_v" USING btree ("version_created_at");
  CREATE INDEX "_audio_messages_v_version_version__status_idx" ON "_audio_messages_v" USING btree ("version__status");
  CREATE INDEX "_audio_messages_v_version_version_filename_idx" ON "_audio_messages_v" USING btree ("version_filename");
  CREATE INDEX "_audio_messages_v_created_at_idx" ON "_audio_messages_v" USING btree ("created_at");
  CREATE INDEX "_audio_messages_v_updated_at_idx" ON "_audio_messages_v" USING btree ("updated_at");
  CREATE INDEX "_audio_messages_v_latest_idx" ON "_audio_messages_v" USING btree ("latest");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_shop_items_id_idx" ON "payload_locked_documents_rels" USING btree ("shop_items_id");
  CREATE INDEX "payload_locked_documents_rels_event_programmes_id_idx" ON "payload_locked_documents_rels" USING btree ("event_programmes_id");
  CREATE INDEX "payload_locked_documents_rels_event_dates_id_idx" ON "payload_locked_documents_rels" USING btree ("event_dates_id");
  CREATE INDEX "payload_locked_documents_rels_images_id_idx" ON "payload_locked_documents_rels" USING btree ("images_id");
  CREATE INDEX "payload_locked_documents_rels_video_edits_id_idx" ON "payload_locked_documents_rels" USING btree ("video_edits_id");
  CREATE INDEX "payload_locked_documents_rels_audio_messages_id_idx" ON "payload_locked_documents_rels" USING btree ("audio_messages_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "home_meet_stats_order_idx" ON "home_meet_stats" USING btree ("_order");
  CREATE INDEX "home_meet_stats_parent_id_idx" ON "home_meet_stats" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_book_order_idx" ON "home_blocks_book" USING btree ("_order");
  CREATE INDEX "home_blocks_book_parent_id_idx" ON "home_blocks_book" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_book_path_idx" ON "home_blocks_book" USING btree ("_path");
  CREATE INDEX "home_blocks_book_item_idx" ON "home_blocks_book" USING btree ("item_id");
  CREATE INDEX "home_blocks_video_series_order_idx" ON "home_blocks_video_series" USING btree ("_order");
  CREATE INDEX "home_blocks_video_series_parent_id_idx" ON "home_blocks_video_series" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_video_series_path_idx" ON "home_blocks_video_series" USING btree ("_path");
  CREATE INDEX "home_blocks_video_series_image_idx" ON "home_blocks_video_series" USING btree ("image_id");
  CREATE INDEX "home_hero_hero_portrait_idx" ON "home" USING btree ("hero_portrait_id");
  CREATE INDEX "home_meet_meet_portrait_idx" ON "home" USING btree ("meet_portrait_id");
  CREATE INDEX "home__status_idx" ON "home" USING btree ("_status");
  CREATE INDEX "home_rels_order_idx" ON "home_rels" USING btree ("order");
  CREATE INDEX "home_rels_parent_idx" ON "home_rels" USING btree ("parent_id");
  CREATE INDEX "home_rels_path_idx" ON "home_rels" USING btree ("path");
  CREATE INDEX "home_rels_images_id_idx" ON "home_rels" USING btree ("images_id");
  CREATE INDEX "_home_v_version_meet_stats_order_idx" ON "_home_v_version_meet_stats" USING btree ("_order");
  CREATE INDEX "_home_v_version_meet_stats_parent_id_idx" ON "_home_v_version_meet_stats" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_book_order_idx" ON "_home_v_blocks_book" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_book_parent_id_idx" ON "_home_v_blocks_book" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_book_path_idx" ON "_home_v_blocks_book" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_book_item_idx" ON "_home_v_blocks_book" USING btree ("item_id");
  CREATE INDEX "_home_v_blocks_video_series_order_idx" ON "_home_v_blocks_video_series" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_video_series_parent_id_idx" ON "_home_v_blocks_video_series" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_video_series_path_idx" ON "_home_v_blocks_video_series" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_video_series_image_idx" ON "_home_v_blocks_video_series" USING btree ("image_id");
  CREATE INDEX "_home_v_version_hero_version_hero_portrait_idx" ON "_home_v" USING btree ("version_hero_portrait_id");
  CREATE INDEX "_home_v_version_meet_version_meet_portrait_idx" ON "_home_v" USING btree ("version_meet_portrait_id");
  CREATE INDEX "_home_v_version_version__status_idx" ON "_home_v" USING btree ("version__status");
  CREATE INDEX "_home_v_created_at_idx" ON "_home_v" USING btree ("created_at");
  CREATE INDEX "_home_v_updated_at_idx" ON "_home_v" USING btree ("updated_at");
  CREATE INDEX "_home_v_latest_idx" ON "_home_v" USING btree ("latest");
  CREATE INDEX "_home_v_rels_order_idx" ON "_home_v_rels" USING btree ("order");
  CREATE INDEX "_home_v_rels_parent_idx" ON "_home_v_rels" USING btree ("parent_id");
  CREATE INDEX "_home_v_rels_path_idx" ON "_home_v_rels" USING btree ("path");
  CREATE INDEX "_home_v_rels_images_id_idx" ON "_home_v_rels" USING btree ("images_id");
  CREATE INDEX "about_journey_milestones_order_idx" ON "about_journey_milestones" USING btree ("_order");
  CREATE INDEX "about_journey_milestones_parent_id_idx" ON "about_journey_milestones" USING btree ("_parent_id");
  CREATE INDEX "about_hero_hero_portrait_idx" ON "about" USING btree ("hero_portrait_id");
  CREATE INDEX "about_story_story_portrait_idx" ON "about" USING btree ("story_portrait_id");
  CREATE INDEX "about__status_idx" ON "about" USING btree ("_status");
  CREATE INDEX "about_rels_order_idx" ON "about_rels" USING btree ("order");
  CREATE INDEX "about_rels_parent_idx" ON "about_rels" USING btree ("parent_id");
  CREATE INDEX "about_rels_path_idx" ON "about_rels" USING btree ("path");
  CREATE INDEX "about_rels_images_id_idx" ON "about_rels" USING btree ("images_id");
  CREATE INDEX "_about_v_version_journey_milestones_order_idx" ON "_about_v_version_journey_milestones" USING btree ("_order");
  CREATE INDEX "_about_v_version_journey_milestones_parent_id_idx" ON "_about_v_version_journey_milestones" USING btree ("_parent_id");
  CREATE INDEX "_about_v_version_hero_version_hero_portrait_idx" ON "_about_v" USING btree ("version_hero_portrait_id");
  CREATE INDEX "_about_v_version_story_version_story_portrait_idx" ON "_about_v" USING btree ("version_story_portrait_id");
  CREATE INDEX "_about_v_version_version__status_idx" ON "_about_v" USING btree ("version__status");
  CREATE INDEX "_about_v_created_at_idx" ON "_about_v" USING btree ("created_at");
  CREATE INDEX "_about_v_updated_at_idx" ON "_about_v" USING btree ("updated_at");
  CREATE INDEX "_about_v_latest_idx" ON "_about_v" USING btree ("latest");
  CREATE INDEX "_about_v_rels_order_idx" ON "_about_v_rels" USING btree ("order");
  CREATE INDEX "_about_v_rels_parent_idx" ON "_about_v_rels" USING btree ("parent_id");
  CREATE INDEX "_about_v_rels_path_idx" ON "_about_v_rels" USING btree ("path");
  CREATE INDEX "_about_v_rels_images_id_idx" ON "_about_v_rels" USING btree ("images_id");
  CREATE INDEX "contact_topics_items_order_idx" ON "contact_topics_items" USING btree ("_order");
  CREATE INDEX "contact_topics_items_parent_id_idx" ON "contact_topics_items" USING btree ("_parent_id");
  CREATE INDEX "contact__status_idx" ON "contact" USING btree ("_status");
  CREATE INDEX "_contact_v_version_topics_items_order_idx" ON "_contact_v_version_topics_items" USING btree ("_order");
  CREATE INDEX "_contact_v_version_topics_items_parent_id_idx" ON "_contact_v_version_topics_items" USING btree ("_parent_id");
  CREATE INDEX "_contact_v_version_version__status_idx" ON "_contact_v" USING btree ("version__status");
  CREATE INDEX "_contact_v_created_at_idx" ON "_contact_v" USING btree ("created_at");
  CREATE INDEX "_contact_v_updated_at_idx" ON "_contact_v" USING btree ("updated_at");
  CREATE INDEX "_contact_v_latest_idx" ON "_contact_v" USING btree ("latest");
  CREATE INDEX "events_page__status_idx" ON "events_page" USING btree ("_status");
  CREATE INDEX "events_page_rels_order_idx" ON "events_page_rels" USING btree ("order");
  CREATE INDEX "events_page_rels_parent_idx" ON "events_page_rels" USING btree ("parent_id");
  CREATE INDEX "events_page_rels_path_idx" ON "events_page_rels" USING btree ("path");
  CREATE INDEX "events_page_rels_images_id_idx" ON "events_page_rels" USING btree ("images_id");
  CREATE INDEX "_events_page_v_version_version__status_idx" ON "_events_page_v" USING btree ("version__status");
  CREATE INDEX "_events_page_v_created_at_idx" ON "_events_page_v" USING btree ("created_at");
  CREATE INDEX "_events_page_v_updated_at_idx" ON "_events_page_v" USING btree ("updated_at");
  CREATE INDEX "_events_page_v_latest_idx" ON "_events_page_v" USING btree ("latest");
  CREATE INDEX "_events_page_v_rels_order_idx" ON "_events_page_v_rels" USING btree ("order");
  CREATE INDEX "_events_page_v_rels_parent_idx" ON "_events_page_v_rels" USING btree ("parent_id");
  CREATE INDEX "_events_page_v_rels_path_idx" ON "_events_page_v_rels" USING btree ("path");
  CREATE INDEX "_events_page_v_rels_images_id_idx" ON "_events_page_v_rels" USING btree ("images_id");
  CREATE INDEX "shop_page_featured_featured_item_idx" ON "shop_page" USING btree ("featured_item_id");
  CREATE INDEX "shop_page__status_idx" ON "shop_page" USING btree ("_status");
  CREATE INDEX "_shop_page_v_version_featured_version_featured_item_idx" ON "_shop_page_v" USING btree ("version_featured_item_id");
  CREATE INDEX "_shop_page_v_version_version__status_idx" ON "_shop_page_v" USING btree ("version__status");
  CREATE INDEX "_shop_page_v_created_at_idx" ON "_shop_page_v" USING btree ("created_at");
  CREATE INDEX "_shop_page_v_updated_at_idx" ON "_shop_page_v" USING btree ("updated_at");
  CREATE INDEX "_shop_page_v_latest_idx" ON "_shop_page_v" USING btree ("latest");
  CREATE INDEX "media_page__status_idx" ON "media_page" USING btree ("_status");
  CREATE INDEX "_media_page_v_version_version__status_idx" ON "_media_page_v" USING btree ("version__status");
  CREATE INDEX "_media_page_v_created_at_idx" ON "_media_page_v" USING btree ("created_at");
  CREATE INDEX "_media_page_v_updated_at_idx" ON "_media_page_v" USING btree ("updated_at");
  CREATE INDEX "_media_page_v_latest_idx" ON "_media_page_v" USING btree ("latest");
  CREATE INDEX "site_settings_socials_order_idx" ON "site_settings_socials" USING btree ("_order");
  CREATE INDEX "site_settings_socials_parent_id_idx" ON "site_settings_socials" USING btree ("_parent_id");
  CREATE INDEX "site_settings__status_idx" ON "site_settings" USING btree ("_status");
  CREATE INDEX "_site_settings_v_version_socials_order_idx" ON "_site_settings_v_version_socials" USING btree ("_order");
  CREATE INDEX "_site_settings_v_version_socials_parent_id_idx" ON "_site_settings_v_version_socials" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_version_version__status_idx" ON "_site_settings_v" USING btree ("version__status");
  CREATE INDEX "_site_settings_v_created_at_idx" ON "_site_settings_v" USING btree ("created_at");
  CREATE INDEX "_site_settings_v_updated_at_idx" ON "_site_settings_v" USING btree ("updated_at");
  CREATE INDEX "_site_settings_v_latest_idx" ON "_site_settings_v" USING btree ("latest");
  CREATE INDEX "word_for_today_image_idx" ON "word_for_today" USING btree ("image_id");
  CREATE INDEX "word_for_today__status_idx" ON "word_for_today" USING btree ("_status");
  CREATE INDEX "_word_for_today_v_version_version_image_idx" ON "_word_for_today_v" USING btree ("version_image_id");
  CREATE INDEX "_word_for_today_v_version_version__status_idx" ON "_word_for_today_v" USING btree ("version__status");
  CREATE INDEX "_word_for_today_v_created_at_idx" ON "_word_for_today_v" USING btree ("created_at");
  CREATE INDEX "_word_for_today_v_updated_at_idx" ON "_word_for_today_v" USING btree ("updated_at");
  CREATE INDEX "_word_for_today_v_latest_idx" ON "_word_for_today_v" USING btree ("latest");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "shop_items_blocks_store" CASCADE;
  DROP TABLE "shop_items_blocks_whatsapp" CASCADE;
  DROP TABLE "shop_items_blocks_email" CASCADE;
  DROP TABLE "shop_items_formats" CASCADE;
  DROP TABLE "shop_items_details" CASCADE;
  DROP TABLE "shop_items" CASCADE;
  DROP TABLE "_shop_items_v_blocks_store" CASCADE;
  DROP TABLE "_shop_items_v_blocks_whatsapp" CASCADE;
  DROP TABLE "_shop_items_v_blocks_email" CASCADE;
  DROP TABLE "_shop_items_v_version_formats" CASCADE;
  DROP TABLE "_shop_items_v_version_details" CASCADE;
  DROP TABLE "_shop_items_v" CASCADE;
  DROP TABLE "event_programmes" CASCADE;
  DROP TABLE "_event_programmes_v" CASCADE;
  DROP TABLE "event_dates" CASCADE;
  DROP TABLE "_event_dates_v" CASCADE;
  DROP TABLE "images" CASCADE;
  DROP TABLE "video_edits" CASCADE;
  DROP TABLE "_video_edits_v" CASCADE;
  DROP TABLE "audio_messages" CASCADE;
  DROP TABLE "_audio_messages_v" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "home_meet_stats" CASCADE;
  DROP TABLE "home_blocks_book" CASCADE;
  DROP TABLE "home_blocks_video_series" CASCADE;
  DROP TABLE "home" CASCADE;
  DROP TABLE "home_rels" CASCADE;
  DROP TABLE "_home_v_version_meet_stats" CASCADE;
  DROP TABLE "_home_v_blocks_book" CASCADE;
  DROP TABLE "_home_v_blocks_video_series" CASCADE;
  DROP TABLE "_home_v" CASCADE;
  DROP TABLE "_home_v_rels" CASCADE;
  DROP TABLE "about_journey_milestones" CASCADE;
  DROP TABLE "about" CASCADE;
  DROP TABLE "about_rels" CASCADE;
  DROP TABLE "_about_v_version_journey_milestones" CASCADE;
  DROP TABLE "_about_v" CASCADE;
  DROP TABLE "_about_v_rels" CASCADE;
  DROP TABLE "contact_topics_items" CASCADE;
  DROP TABLE "contact" CASCADE;
  DROP TABLE "_contact_v_version_topics_items" CASCADE;
  DROP TABLE "_contact_v" CASCADE;
  DROP TABLE "events_page" CASCADE;
  DROP TABLE "events_page_rels" CASCADE;
  DROP TABLE "_events_page_v" CASCADE;
  DROP TABLE "_events_page_v_rels" CASCADE;
  DROP TABLE "shop_page" CASCADE;
  DROP TABLE "_shop_page_v" CASCADE;
  DROP TABLE "media_page" CASCADE;
  DROP TABLE "_media_page_v" CASCADE;
  DROP TABLE "site_settings_socials" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "_site_settings_v_version_socials" CASCADE;
  DROP TABLE "_site_settings_v" CASCADE;
  DROP TABLE "word_for_today" CASCADE;
  DROP TABLE "_word_for_today_v" CASCADE;
  DROP TYPE "public"."enum_shop_items_kind";
  DROP TYPE "public"."enum_shop_items_cover";
  DROP TYPE "public"."enum_shop_items_status";
  DROP TYPE "public"."enum__shop_items_v_version_kind";
  DROP TYPE "public"."enum__shop_items_v_version_cover";
  DROP TYPE "public"."enum__shop_items_v_version_status";
  DROP TYPE "public"."enum_event_programmes_status";
  DROP TYPE "public"."enum__event_programmes_v_version_status";
  DROP TYPE "public"."enum_event_dates_startsat_tz";
  DROP TYPE "public"."enum_event_dates_status";
  DROP TYPE "public"."enum__event_dates_v_version_startsat_tz";
  DROP TYPE "public"."enum__event_dates_v_version_status";
  DROP TYPE "public"."enum_video_edits_frame";
  DROP TYPE "public"."enum_video_edits_status";
  DROP TYPE "public"."enum__video_edits_v_version_frame";
  DROP TYPE "public"."enum__video_edits_v_version_status";
  DROP TYPE "public"."enum_audio_messages_recordedat_tz";
  DROP TYPE "public"."enum_audio_messages_cover";
  DROP TYPE "public"."enum_audio_messages_status";
  DROP TYPE "public"."enum__audio_messages_v_version_recordedat_tz";
  DROP TYPE "public"."enum__audio_messages_v_version_cover";
  DROP TYPE "public"."enum__audio_messages_v_version_status";
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_home_status";
  DROP TYPE "public"."enum__home_v_version_status";
  DROP TYPE "public"."enum_about_status";
  DROP TYPE "public"."enum__about_v_version_status";
  DROP TYPE "public"."enum_contact_status";
  DROP TYPE "public"."enum__contact_v_version_status";
  DROP TYPE "public"."enum_events_page_status";
  DROP TYPE "public"."enum__events_page_v_version_status";
  DROP TYPE "public"."enum_shop_page_status";
  DROP TYPE "public"."enum__shop_page_v_version_status";
  DROP TYPE "public"."enum_media_page_status";
  DROP TYPE "public"."enum__media_page_v_version_status";
  DROP TYPE "public"."enum_site_settings_socials_platform";
  DROP TYPE "public"."enum_site_settings_status";
  DROP TYPE "public"."enum__site_settings_v_version_socials_platform";
  DROP TYPE "public"."enum__site_settings_v_version_status";
  DROP TYPE "public"."enum_word_for_today_status";
  DROP TYPE "public"."enum__word_for_today_v_version_status";`)
}
