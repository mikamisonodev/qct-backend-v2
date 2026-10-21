CREATE TABLE "owner_notification" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" varchar(64) NOT NULL,
	"submission_id" uuid NOT NULL,
	"message" varchar(2048) NOT NULL,
	"admin_note" varchar(2048),
	"is_read" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "owner_registration" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" varchar(64) NOT NULL,
	"business_name" varchar(128) NOT NULL,
	"business_address" varchar(512) NOT NULL,
	"business_phone" varchar(32) NOT NULL,
	"status" "submission_status" DEFAULT 'pending'::"submission_status" NOT NULL,
	"admin_note" varchar(2048),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "is_poi_owner_verified" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE INDEX "owner_notification_created_at_idx" ON "owner_notification" ("created_at");--> statement-breakpoint
CREATE INDEX "owner_notification_user_id_idx" ON "owner_notification" ("user_id");--> statement-breakpoint
ALTER TABLE "owner_notification" ADD CONSTRAINT "owner_notification_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "owner_notification" ADD CONSTRAINT "owner_notification_submission_id_poi_submission_id_fkey" FOREIGN KEY ("submission_id") REFERENCES "poi_submission"("id");--> statement-breakpoint
ALTER TABLE "owner_registration" ADD CONSTRAINT "owner_registration_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id");