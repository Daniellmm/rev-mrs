import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  // Hand-edited: DROP TABLE … CASCADE above already removes the foreign keys that point at the
  // programme tables, so those three DROP CONSTRAINTs are IF EXISTS.
  await db.execute(sql`
   CREATE TYPE "public"."enum_event_dates_link_kind" AS ENUM('register', 'website');
  CREATE TYPE "public"."enum__event_dates_v_version_link_kind" AS ENUM('register', 'website');
  ALTER TABLE "event_programmes_faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "event_programmes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "event_programmes_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_event_programmes_v_version_faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_event_programmes_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_event_programmes_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "event_programmes_faqs" CASCADE;
  DROP TABLE "event_programmes" CASCADE;
  DROP TABLE "event_programmes_rels" CASCADE;
  DROP TABLE "_event_programmes_v_version_faqs" CASCADE;
  DROP TABLE "_event_programmes_v" CASCADE;
  DROP TABLE "_event_programmes_v_rels" CASCADE;
  ALTER TABLE "event_dates" DROP CONSTRAINT IF EXISTS "event_dates_programme_id_event_programmes_id_fk";
  
  ALTER TABLE "_event_dates_v" DROP CONSTRAINT IF EXISTS "_event_dates_v_version_programme_id_event_programmes_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_event_programmes_fk";
  
  DROP INDEX "event_dates_programme_idx";
  DROP INDEX "_event_dates_v_version_version_programme_idx";
  DROP INDEX "payload_locked_documents_rels_event_programmes_id_idx";
  ALTER TABLE "event_dates" ADD COLUMN "link" varchar;
  ALTER TABLE "event_dates" ADD COLUMN "link_kind" "enum_event_dates_link_kind" DEFAULT 'register';
  ALTER TABLE "_event_dates_v" ADD COLUMN "version_link" varchar;
  ALTER TABLE "_event_dates_v" ADD COLUMN "version_link_kind" "enum__event_dates_v_version_link_kind" DEFAULT 'register';
  ALTER TABLE "events_page" ADD COLUMN "labels_visit_website" varchar DEFAULT 'Visit website';
  ALTER TABLE "_events_page_v" ADD COLUMN "version_labels_visit_website" varchar DEFAULT 'Visit website';
  ALTER TABLE "event_dates" DROP COLUMN "registration";
  ALTER TABLE "event_dates" DROP COLUMN "programme_id";
  ALTER TABLE "_event_dates_v" DROP COLUMN "version_registration";
  ALTER TABLE "_event_dates_v" DROP COLUMN "version_programme_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "event_programmes_id";
  ALTER TABLE "events_page" DROP COLUMN "programme_coming_soon";
  ALTER TABLE "events_page" DROP COLUMN "labels_gatherings";
  ALTER TABLE "events_page" DROP COLUMN "labels_about";
  ALTER TABLE "events_page" DROP COLUMN "labels_programme_dates";
  ALTER TABLE "events_page" DROP COLUMN "labels_faqs";
  ALTER TABLE "events_page" DROP COLUMN "labels_gallery";
  ALTER TABLE "events_page" DROP COLUMN "labels_registration_soon";
  ALTER TABLE "events_page" DROP COLUMN "labels_view_programme";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_programme_coming_soon";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_labels_gatherings";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_labels_about";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_labels_programme_dates";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_labels_faqs";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_labels_gallery";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_labels_registration_soon";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_labels_view_programme";
  DROP TYPE "public"."enum_event_programmes_status";
  DROP TYPE "public"."enum__event_programmes_v_version_status";
  DROP TYPE "public"."enum_event_dates_registration";
  DROP TYPE "public"."enum__event_dates_v_version_registration";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_event_programmes_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__event_programmes_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_event_dates_registration" AS ENUM('none', 'soon', 'open');
  CREATE TYPE "public"."enum__event_dates_v_version_registration" AS ENUM('none', 'soon', 'open');
  CREATE TABLE "event_programmes_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar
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
  	"about" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_event_programmes_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "event_programmes_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"images_id" integer
  );
  
  CREATE TABLE "_event_programmes_v_version_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"_uuid" varchar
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
  	"version_about" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__event_programmes_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_event_programmes_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"images_id" integer
  );
  
  ALTER TABLE "event_dates" ADD COLUMN "registration" "enum_event_dates_registration" DEFAULT 'none';
  ALTER TABLE "event_dates" ADD COLUMN "programme_id" integer;
  ALTER TABLE "_event_dates_v" ADD COLUMN "version_registration" "enum__event_dates_v_version_registration" DEFAULT 'none';
  ALTER TABLE "_event_dates_v" ADD COLUMN "version_programme_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "event_programmes_id" integer;
  ALTER TABLE "events_page" ADD COLUMN "programme_coming_soon" varchar;
  ALTER TABLE "events_page" ADD COLUMN "labels_gatherings" varchar DEFAULT 'Our gatherings';
  ALTER TABLE "events_page" ADD COLUMN "labels_about" varchar DEFAULT 'About';
  ALTER TABLE "events_page" ADD COLUMN "labels_programme_dates" varchar DEFAULT 'Dates';
  ALTER TABLE "events_page" ADD COLUMN "labels_faqs" varchar DEFAULT 'Good to know';
  ALTER TABLE "events_page" ADD COLUMN "labels_gallery" varchar DEFAULT 'Gallery';
  ALTER TABLE "events_page" ADD COLUMN "labels_registration_soon" varchar DEFAULT 'Registration opens soon';
  ALTER TABLE "events_page" ADD COLUMN "labels_view_programme" varchar DEFAULT 'About this gathering';
  ALTER TABLE "_events_page_v" ADD COLUMN "version_programme_coming_soon" varchar;
  ALTER TABLE "_events_page_v" ADD COLUMN "version_labels_gatherings" varchar DEFAULT 'Our gatherings';
  ALTER TABLE "_events_page_v" ADD COLUMN "version_labels_about" varchar DEFAULT 'About';
  ALTER TABLE "_events_page_v" ADD COLUMN "version_labels_programme_dates" varchar DEFAULT 'Dates';
  ALTER TABLE "_events_page_v" ADD COLUMN "version_labels_faqs" varchar DEFAULT 'Good to know';
  ALTER TABLE "_events_page_v" ADD COLUMN "version_labels_gallery" varchar DEFAULT 'Gallery';
  ALTER TABLE "_events_page_v" ADD COLUMN "version_labels_registration_soon" varchar DEFAULT 'Registration opens soon';
  ALTER TABLE "_events_page_v" ADD COLUMN "version_labels_view_programme" varchar DEFAULT 'About this gathering';
  ALTER TABLE "event_programmes_faqs" ADD CONSTRAINT "event_programmes_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."event_programmes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "event_programmes" ADD CONSTRAINT "event_programmes_image_id_images_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_programmes_rels" ADD CONSTRAINT "event_programmes_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."event_programmes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "event_programmes_rels" ADD CONSTRAINT "event_programmes_rels_images_fk" FOREIGN KEY ("images_id") REFERENCES "public"."images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_event_programmes_v_version_faqs" ADD CONSTRAINT "_event_programmes_v_version_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_event_programmes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_event_programmes_v" ADD CONSTRAINT "_event_programmes_v_parent_id_event_programmes_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."event_programmes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_event_programmes_v" ADD CONSTRAINT "_event_programmes_v_version_image_id_images_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_event_programmes_v_rels" ADD CONSTRAINT "_event_programmes_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_event_programmes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_event_programmes_v_rels" ADD CONSTRAINT "_event_programmes_v_rels_images_fk" FOREIGN KEY ("images_id") REFERENCES "public"."images"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "event_programmes_faqs_order_idx" ON "event_programmes_faqs" USING btree ("_order");
  CREATE INDEX "event_programmes_faqs_parent_id_idx" ON "event_programmes_faqs" USING btree ("_parent_id");
  CREATE INDEX "event_programmes__order_idx" ON "event_programmes" USING btree ("_order");
  CREATE UNIQUE INDEX "event_programmes_slug_idx" ON "event_programmes" USING btree ("slug");
  CREATE INDEX "event_programmes_image_idx" ON "event_programmes" USING btree ("image_id");
  CREATE INDEX "event_programmes_updated_at_idx" ON "event_programmes" USING btree ("updated_at");
  CREATE INDEX "event_programmes_created_at_idx" ON "event_programmes" USING btree ("created_at");
  CREATE INDEX "event_programmes__status_idx" ON "event_programmes" USING btree ("_status");
  CREATE INDEX "event_programmes_rels_order_idx" ON "event_programmes_rels" USING btree ("order");
  CREATE INDEX "event_programmes_rels_parent_idx" ON "event_programmes_rels" USING btree ("parent_id");
  CREATE INDEX "event_programmes_rels_path_idx" ON "event_programmes_rels" USING btree ("path");
  CREATE INDEX "event_programmes_rels_images_id_idx" ON "event_programmes_rels" USING btree ("images_id");
  CREATE INDEX "_event_programmes_v_version_faqs_order_idx" ON "_event_programmes_v_version_faqs" USING btree ("_order");
  CREATE INDEX "_event_programmes_v_version_faqs_parent_id_idx" ON "_event_programmes_v_version_faqs" USING btree ("_parent_id");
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
  CREATE INDEX "_event_programmes_v_autosave_idx" ON "_event_programmes_v" USING btree ("autosave");
  CREATE INDEX "_event_programmes_v_rels_order_idx" ON "_event_programmes_v_rels" USING btree ("order");
  CREATE INDEX "_event_programmes_v_rels_parent_idx" ON "_event_programmes_v_rels" USING btree ("parent_id");
  CREATE INDEX "_event_programmes_v_rels_path_idx" ON "_event_programmes_v_rels" USING btree ("path");
  CREATE INDEX "_event_programmes_v_rels_images_id_idx" ON "_event_programmes_v_rels" USING btree ("images_id");
  ALTER TABLE "event_dates" ADD CONSTRAINT "event_dates_programme_id_event_programmes_id_fk" FOREIGN KEY ("programme_id") REFERENCES "public"."event_programmes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_event_dates_v" ADD CONSTRAINT "_event_dates_v_version_programme_id_event_programmes_id_fk" FOREIGN KEY ("version_programme_id") REFERENCES "public"."event_programmes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_event_programmes_fk" FOREIGN KEY ("event_programmes_id") REFERENCES "public"."event_programmes"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "event_dates_programme_idx" ON "event_dates" USING btree ("programme_id");
  CREATE INDEX "_event_dates_v_version_version_programme_idx" ON "_event_dates_v" USING btree ("version_programme_id");
  CREATE INDEX "payload_locked_documents_rels_event_programmes_id_idx" ON "payload_locked_documents_rels" USING btree ("event_programmes_id");
  ALTER TABLE "event_dates" DROP COLUMN "link";
  ALTER TABLE "event_dates" DROP COLUMN "link_kind";
  ALTER TABLE "_event_dates_v" DROP COLUMN "version_link";
  ALTER TABLE "_event_dates_v" DROP COLUMN "version_link_kind";
  ALTER TABLE "events_page" DROP COLUMN "labels_visit_website";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_labels_visit_website";
  DROP TYPE "public"."enum_event_dates_link_kind";
  DROP TYPE "public"."enum__event_dates_v_version_link_kind";`)
}
