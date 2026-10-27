ALTER TABLE "poi" ADD COLUMN "geofence_radius" smallint DEFAULT 30 NOT NULL;--> statement-breakpoint
ALTER TABLE "poi_submission" ADD COLUMN "geofence_radius" smallint;