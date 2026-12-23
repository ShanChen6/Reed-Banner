ALTER TABLE "dtk_matches" ADD COLUMN "access" text DEFAULT 'locked' NOT NULL;--> statement-breakpoint
ALTER TABLE "go_matches" ADD COLUMN "access" text DEFAULT 'locked' NOT NULL;--> statement-breakpoint
ALTER TABLE "pvp_rooms" ADD COLUMN "access" text DEFAULT 'locked' NOT NULL;--> statement-breakpoint
ALTER TABLE "tqk_matches" ADD COLUMN "access" text DEFAULT 'locked' NOT NULL;--> statement-breakpoint
CREATE INDEX "dtk_matches_open_idx" ON "dtk_matches" USING btree ("status","access","updated_at");--> statement-breakpoint
CREATE INDEX "go_matches_open_idx" ON "go_matches" USING btree ("status","access","updated_at");--> statement-breakpoint
CREATE INDEX "tqk_matches_open_idx" ON "tqk_matches" USING btree ("status","access","updated_at");