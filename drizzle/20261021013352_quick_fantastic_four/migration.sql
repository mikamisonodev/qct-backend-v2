CREATE TYPE "language" AS ENUM('vi', 'en', 'ja', 'ko', 'zh');--> statement-breakpoint
CREATE TYPE "status" AS ENUM('processing', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "submission_status" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
CREATE TABLE "account" (
	"id" varchar(64) PRIMARY KEY,
	"account_id" varchar(256) NOT NULL,
	"provider_id" varchar(256) NOT NULL,
	"user_id" varchar(64) NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" varchar(256),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" varchar(64) PRIMARY KEY,
	"expires_at" timestamp NOT NULL,
	"token" varchar(1024) NOT NULL UNIQUE,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" varchar(45),
	"user_agent" text,
	"user_id" varchar(64) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" varchar(64) PRIMARY KEY,
	"name" varchar(128) NOT NULL,
	"email" varchar(64) NOT NULL UNIQUE,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" varchar(256),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" varchar(64) PRIMARY KEY,
	"identifier" varchar(256) NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "poi" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"owner_id" varchar(64) NOT NULL,
	"name" varchar(128) NOT NULL,
	"menu_id" varchar(128) NOT NULL,
	"location" geometry(point,4326) NOT NULL,
	"images" varchar(128)[] DEFAULT '{}'::varchar(128)[] NOT NULL,
	"audio_status" "status" DEFAULT 'processing'::"status" NOT NULL,
	"activation_request" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "poi_localization" (
	"poi_id" uuid,
	"language" "language",
	"description" varchar(2048) NOT NULL,
	"audio_url" varchar(128) NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "poi_localization_pkey" PRIMARY KEY("poi_id","language")
);
--> statement-breakpoint
CREATE TABLE "poi_menu" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" varchar(128) NOT NULL,
	"image" varchar(128) NOT NULL,
	"owner_id" varchar(64) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "poi_menu_localization" (
	"menu_id" uuid,
	"language" "language",
	"description" varchar(2048) NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "poi_menu_localization_pkey" PRIMARY KEY("menu_id","language")
);
--> statement-breakpoint
CREATE TABLE "poi_submission" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" varchar(128) NOT NULL,
	"description" varchar(2048) NOT NULL,
	"images" varchar(128)[] DEFAULT '{}'::varchar(128)[] NOT NULL,
	"locations" geometry(point,4326) NOT NULL,
	"address" varchar(256) NOT NULL,
	"poi_id" uuid,
	"owner_id" varchar(64) NOT NULL,
	"menu_id" varchar(128) NOT NULL,
	"status" "submission_status" DEFAULT 'pending'::"submission_status" NOT NULL,
	"admin_note" varchar(2048),
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "account_userId_idx" ON "account" ("user_id");--> statement-breakpoint
CREATE INDEX "session_userId_idx" ON "session" ("user_id");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" ("identifier");--> statement-breakpoint
CREATE INDEX "poi_location_idx" ON "poi" USING gist ("location");--> statement-breakpoint
CREATE INDEX "poi_owner_id_idx" ON "poi" ("owner_id");--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "poi" ADD CONSTRAINT "poi_owner_id_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "poi" ADD CONSTRAINT "poi_menu_id_poi_menu_id_fkey" FOREIGN KEY ("menu_id") REFERENCES "poi_menu"("id");--> statement-breakpoint
ALTER TABLE "poi_localization" ADD CONSTRAINT "poi_localization_poi_id_poi_id_fkey" FOREIGN KEY ("poi_id") REFERENCES "poi"("id");--> statement-breakpoint
ALTER TABLE "poi_menu" ADD CONSTRAINT "poi_menu_owner_id_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "poi_menu_localization" ADD CONSTRAINT "poi_menu_localization_menu_id_poi_menu_id_fkey" FOREIGN KEY ("menu_id") REFERENCES "poi_menu"("id");--> statement-breakpoint
ALTER TABLE "poi_submission" ADD CONSTRAINT "poi_submission_poi_id_poi_id_fkey" FOREIGN KEY ("poi_id") REFERENCES "poi"("id");--> statement-breakpoint
ALTER TABLE "poi_submission" ADD CONSTRAINT "poi_submission_owner_id_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "poi_submission" ADD CONSTRAINT "poi_submission_menu_id_poi_menu_id_fkey" FOREIGN KEY ("menu_id") REFERENCES "poi_menu"("id");