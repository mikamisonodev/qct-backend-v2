CREATE TABLE "poi_localization_listen" (
	"poi_id" uuid,
	"language" "language",
	"recorded_at" timestamp,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "poi_localization_listen_pkey" PRIMARY KEY("poi_id","language","recorded_at")
);
--> statement-breakpoint
CREATE TABLE "poi_menu_visit" (
	"menu_id" uuid,
	"recorded_at" timestamp,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "poi_menu_visit_pkey" PRIMARY KEY("menu_id","recorded_at")
);
--> statement-breakpoint
CREATE TABLE "poi_visit" (
	"poi_id" uuid,
	"recorded_at" timestamp,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "poi_visit_pkey" PRIMARY KEY("poi_id","recorded_at")
);
--> statement-breakpoint
CREATE INDEX "poi_localization_listen_recorded_at_idx" ON "poi_localization_listen" ("recorded_at");--> statement-breakpoint
CREATE INDEX "poi_menu_visit_recorded_at_idx" ON "poi_menu_visit" ("recorded_at");--> statement-breakpoint
CREATE INDEX "poi_visit_recorded_at_idx" ON "poi_visit" ("recorded_at");--> statement-breakpoint
ALTER TABLE "poi_localization_listen" ADD CONSTRAINT "poi_localization_listen_poi_id_poi_id_fkey" FOREIGN KEY ("poi_id") REFERENCES "poi"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "poi_localization_listen" ADD CONSTRAINT "poi_localization_listen_ONuGg1i0lHJB_fkey" FOREIGN KEY ("poi_id","language") REFERENCES "poi_localization"("poi_id","language") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "poi_menu_visit" ADD CONSTRAINT "poi_menu_visit_menu_id_poi_menu_id_fkey" FOREIGN KEY ("menu_id") REFERENCES "poi_menu"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "poi_visit" ADD CONSTRAINT "poi_visit_poi_id_poi_id_fkey" FOREIGN KEY ("poi_id") REFERENCES "poi"("id") ON DELETE CASCADE;