import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_event_dates_endsat_tz" AS ENUM('Africa/Lagos');
  CREATE TYPE "public"."enum_event_dates_registration" AS ENUM('none', 'soon', 'open');
  CREATE TYPE "public"."enum__event_dates_v_version_endsat_tz" AS ENUM('Africa/Lagos');
  CREATE TYPE "public"."enum__event_dates_v_version_registration" AS ENUM('none', 'soon', 'open');
  CREATE TABLE "event_programmes_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar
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
  
  CREATE TABLE "_event_programmes_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"images_id" integer
  );
  
  ALTER TABLE "event_programmes" ADD COLUMN "about" varchar;
  ALTER TABLE "_event_programmes_v" ADD COLUMN "version_about" varchar;
  ALTER TABLE "event_dates" ADD COLUMN "ends_at" timestamp(3) with time zone;
  ALTER TABLE "event_dates" ADD COLUMN "endsat_tz" "enum_event_dates_endsat_tz" DEFAULT 'Africa/Lagos';
  ALTER TABLE "event_dates" ADD COLUMN "venue" varchar;
  ALTER TABLE "event_dates" ADD COLUMN "description" varchar;
  ALTER TABLE "event_dates" ADD COLUMN "registration" "enum_event_dates_registration" DEFAULT 'none';
  ALTER TABLE "_event_dates_v" ADD COLUMN "version_ends_at" timestamp(3) with time zone;
  ALTER TABLE "_event_dates_v" ADD COLUMN "version_endsat_tz" "enum__event_dates_v_version_endsat_tz" DEFAULT 'Africa/Lagos';
  ALTER TABLE "_event_dates_v" ADD COLUMN "version_venue" varchar;
  ALTER TABLE "_event_dates_v" ADD COLUMN "version_description" varchar;
  ALTER TABLE "_event_dates_v" ADD COLUMN "version_registration" "enum__event_dates_v_version_registration" DEFAULT 'none';
  ALTER TABLE "events_page" ADD COLUMN "labels_next_up" varchar DEFAULT 'Next up';
  ALTER TABLE "events_page" ADD COLUMN "labels_upcoming" varchar DEFAULT 'Upcoming';
  ALTER TABLE "events_page" ADD COLUMN "labels_gatherings" varchar DEFAULT 'Our gatherings';
  ALTER TABLE "events_page" ADD COLUMN "labels_about" varchar DEFAULT 'About';
  ALTER TABLE "events_page" ADD COLUMN "labels_programme_dates" varchar DEFAULT 'Dates';
  ALTER TABLE "events_page" ADD COLUMN "labels_faqs" varchar DEFAULT 'Good to know';
  ALTER TABLE "events_page" ADD COLUMN "labels_gallery" varchar DEFAULT 'Gallery';
  ALTER TABLE "events_page" ADD COLUMN "labels_register" varchar DEFAULT 'Register';
  ALTER TABLE "events_page" ADD COLUMN "labels_registration_soon" varchar DEFAULT 'Registration opens soon';
  ALTER TABLE "events_page" ADD COLUMN "labels_view_programme" varchar DEFAULT 'About this gathering';
  ALTER TABLE "_events_page_v" ADD COLUMN "version_labels_next_up" varchar DEFAULT 'Next up';
  ALTER TABLE "_events_page_v" ADD COLUMN "version_labels_upcoming" varchar DEFAULT 'Upcoming';
  ALTER TABLE "_events_page_v" ADD COLUMN "version_labels_gatherings" varchar DEFAULT 'Our gatherings';
  ALTER TABLE "_events_page_v" ADD COLUMN "version_labels_about" varchar DEFAULT 'About';
  ALTER TABLE "_events_page_v" ADD COLUMN "version_labels_programme_dates" varchar DEFAULT 'Dates';
  ALTER TABLE "_events_page_v" ADD COLUMN "version_labels_faqs" varchar DEFAULT 'Good to know';
  ALTER TABLE "_events_page_v" ADD COLUMN "version_labels_gallery" varchar DEFAULT 'Gallery';
  ALTER TABLE "_events_page_v" ADD COLUMN "version_labels_register" varchar DEFAULT 'Register';
  ALTER TABLE "_events_page_v" ADD COLUMN "version_labels_registration_soon" varchar DEFAULT 'Registration opens soon';
  ALTER TABLE "_events_page_v" ADD COLUMN "version_labels_view_programme" varchar DEFAULT 'About this gathering';
  ALTER TABLE "event_programmes_faqs" ADD CONSTRAINT "event_programmes_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."event_programmes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "event_programmes_rels" ADD CONSTRAINT "event_programmes_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."event_programmes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "event_programmes_rels" ADD CONSTRAINT "event_programmes_rels_images_fk" FOREIGN KEY ("images_id") REFERENCES "public"."images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_event_programmes_v_version_faqs" ADD CONSTRAINT "_event_programmes_v_version_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_event_programmes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_event_programmes_v_rels" ADD CONSTRAINT "_event_programmes_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_event_programmes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_event_programmes_v_rels" ADD CONSTRAINT "_event_programmes_v_rels_images_fk" FOREIGN KEY ("images_id") REFERENCES "public"."images"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "event_programmes_faqs_order_idx" ON "event_programmes_faqs" USING btree ("_order");
  CREATE INDEX "event_programmes_faqs_parent_id_idx" ON "event_programmes_faqs" USING btree ("_parent_id");
  CREATE INDEX "event_programmes_rels_order_idx" ON "event_programmes_rels" USING btree ("order");
  CREATE INDEX "event_programmes_rels_parent_idx" ON "event_programmes_rels" USING btree ("parent_id");
  CREATE INDEX "event_programmes_rels_path_idx" ON "event_programmes_rels" USING btree ("path");
  CREATE INDEX "event_programmes_rels_images_id_idx" ON "event_programmes_rels" USING btree ("images_id");
  CREATE INDEX "_event_programmes_v_version_faqs_order_idx" ON "_event_programmes_v_version_faqs" USING btree ("_order");
  CREATE INDEX "_event_programmes_v_version_faqs_parent_id_idx" ON "_event_programmes_v_version_faqs" USING btree ("_parent_id");
  CREATE INDEX "_event_programmes_v_rels_order_idx" ON "_event_programmes_v_rels" USING btree ("order");
  CREATE INDEX "_event_programmes_v_rels_parent_idx" ON "_event_programmes_v_rels" USING btree ("parent_id");
  CREATE INDEX "_event_programmes_v_rels_path_idx" ON "_event_programmes_v_rels" USING btree ("path");
  CREATE INDEX "_event_programmes_v_rels_images_id_idx" ON "_event_programmes_v_rels" USING btree ("images_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "event_programmes_faqs" CASCADE;
  DROP TABLE "event_programmes_rels" CASCADE;
  DROP TABLE "_event_programmes_v_version_faqs" CASCADE;
  DROP TABLE "_event_programmes_v_rels" CASCADE;
  ALTER TABLE "event_programmes" DROP COLUMN "about";
  ALTER TABLE "_event_programmes_v" DROP COLUMN "version_about";
  ALTER TABLE "event_dates" DROP COLUMN "ends_at";
  ALTER TABLE "event_dates" DROP COLUMN "endsat_tz";
  ALTER TABLE "event_dates" DROP COLUMN "venue";
  ALTER TABLE "event_dates" DROP COLUMN "description";
  ALTER TABLE "event_dates" DROP COLUMN "registration";
  ALTER TABLE "_event_dates_v" DROP COLUMN "version_ends_at";
  ALTER TABLE "_event_dates_v" DROP COLUMN "version_endsat_tz";
  ALTER TABLE "_event_dates_v" DROP COLUMN "version_venue";
  ALTER TABLE "_event_dates_v" DROP COLUMN "version_description";
  ALTER TABLE "_event_dates_v" DROP COLUMN "version_registration";
  ALTER TABLE "events_page" DROP COLUMN "labels_next_up";
  ALTER TABLE "events_page" DROP COLUMN "labels_upcoming";
  ALTER TABLE "events_page" DROP COLUMN "labels_gatherings";
  ALTER TABLE "events_page" DROP COLUMN "labels_about";
  ALTER TABLE "events_page" DROP COLUMN "labels_programme_dates";
  ALTER TABLE "events_page" DROP COLUMN "labels_faqs";
  ALTER TABLE "events_page" DROP COLUMN "labels_gallery";
  ALTER TABLE "events_page" DROP COLUMN "labels_register";
  ALTER TABLE "events_page" DROP COLUMN "labels_registration_soon";
  ALTER TABLE "events_page" DROP COLUMN "labels_view_programme";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_labels_next_up";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_labels_upcoming";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_labels_gatherings";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_labels_about";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_labels_programme_dates";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_labels_faqs";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_labels_gallery";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_labels_register";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_labels_registration_soon";
  ALTER TABLE "_events_page_v" DROP COLUMN "version_labels_view_programme";
  DROP TYPE "public"."enum_event_dates_endsat_tz";
  DROP TYPE "public"."enum_event_dates_registration";
  DROP TYPE "public"."enum__event_dates_v_version_endsat_tz";
  DROP TYPE "public"."enum__event_dates_v_version_registration";`)
}
