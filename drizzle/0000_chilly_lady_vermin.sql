CREATE TABLE "scans" (
	"id" uuid PRIMARY KEY NOT NULL,
	"image_fingerprint" varchar(64) NOT NULL,
	"model_name" text NOT NULL,
	"crop_name" text NOT NULL,
	"condition_name" text,
	"healthy" boolean NOT NULL,
	"taxonomy_matched" boolean NOT NULL,
	"raw_label" text NOT NULL,
	"confidence" double precision NOT NULL,
	"alternatives" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"outcome" text NOT NULL,
	"alert_triggered" boolean NOT NULL,
	"alert_severity" text NOT NULL,
	"alert_message" text NOT NULL,
	"recommended_actions" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"treatment" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "scans_created_at_id_idx" ON "scans" USING btree ("created_at","id");--> statement-breakpoint
CREATE INDEX "scans_fingerprint_idx" ON "scans" USING btree ("image_fingerprint");