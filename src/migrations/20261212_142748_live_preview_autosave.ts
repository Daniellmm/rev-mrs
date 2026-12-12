import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "_shop_items_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "_event_programmes_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "_event_dates_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "_video_edits_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "_home_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "_about_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "_contact_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "_events_page_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "_shop_page_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "_media_page_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "_site_settings_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "_word_for_today_v" ADD COLUMN "autosave" boolean;
  CREATE INDEX "_shop_items_v_autosave_idx" ON "_shop_items_v" USING btree ("autosave");
  CREATE INDEX "_event_programmes_v_autosave_idx" ON "_event_programmes_v" USING btree ("autosave");
  CREATE INDEX "_event_dates_v_autosave_idx" ON "_event_dates_v" USING btree ("autosave");
  CREATE INDEX "_video_edits_v_autosave_idx" ON "_video_edits_v" USING btree ("autosave");
  CREATE INDEX "_home_v_autosave_idx" ON "_home_v" USING btree ("autosave");
  CREATE INDEX "_about_v_autosave_idx" ON "_about_v" USING btree ("autosave");
  CREATE INDEX "_contact_v_autosave_idx" ON "_contact_v" USING btree ("autosave");
  CREATE INDEX "_events_page_v_autosave_idx" ON "_events_page_v" USING btree ("autosave");
  CREATE INDEX "_shop_page_v_autosave_idx" ON "_shop_page_v" USING btree ("autosave");
  CREATE INDEX "_media_page_v_autosave_idx" ON "_media_page_v" USING btree ("autosave");
  CREATE INDEX "_site_settings_v_autosave_idx" ON "_site_settings_v" USING btree ("autosave");
  CREATE INDEX "_word_for_today_v_autosave_idx" ON "_word_for_today_v" USING btree ("autosave");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "_shop_items_v_autosave_idx";
  DROP INDEX "_event_programmes_v_autosave_idx";
  DROP INDEX "_event_dates_v_autosave_idx";
  DROP INDEX "_video_edits_v_autosave_idx";
  DROP INDEX "_home_v_autosave_idx";
  DROP INDEX "_about_v_autosave_idx";
  DROP INDEX "_contact_v_autosave_idx";
  DROP INDEX "_events_page_v_autosave_idx";
  DROP INDEX "_shop_page_v_autosave_idx";
  DROP INDEX "_media_page_v_autosave_idx";
  DROP INDEX "_site_settings_v_autosave_idx";
  DROP INDEX "_word_for_today_v_autosave_idx";
  ALTER TABLE "_shop_items_v" DROP COLUMN "autosave";
  ALTER TABLE "_event_programmes_v" DROP COLUMN "autosave";
  ALTER TABLE "_event_dates_v" DROP COLUMN "autosave";
  ALTER TABLE "_video_edits_v" DROP COLUMN "autosave";
  ALTER TABLE "_home_v" DROP COLUMN "autosave";
  ALTER TABLE "_about_v" DROP COLUMN "autosave";
  ALTER TABLE "_contact_v" DROP COLUMN "autosave";
  ALTER TABLE "_events_page_v" DROP COLUMN "autosave";
  ALTER TABLE "_shop_page_v" DROP COLUMN "autosave";
  ALTER TABLE "_media_page_v" DROP COLUMN "autosave";
  ALTER TABLE "_site_settings_v" DROP COLUMN "autosave";
  ALTER TABLE "_word_for_today_v" DROP COLUMN "autosave";`)
}
