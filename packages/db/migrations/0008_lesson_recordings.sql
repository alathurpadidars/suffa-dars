CREATE TABLE "lesson_media" (
	"lesson_id" uuid PRIMARY KEY NOT NULL,
	"published_at" timestamp with time zone,
	"notes_key" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "recordings" (
	"id" uuid PRIMARY KEY NOT NULL,
	"lesson_id" uuid NOT NULL,
	"format" text NOT NULL,
	"status" text DEFAULT 'uploading' NOT NULL,
	"provider" text NOT NULL,
	"provider_ref" text NOT NULL,
	"size_bytes" bigint NOT NULL,
	"duration_seconds" integer,
	"uploaded_by" uuid,
	"ready_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "recordings_format_check" CHECK ("recordings"."format" in ('video', 'audio')),
	CONSTRAINT "recordings_status_check" CHECK ("recordings"."status" in ('uploading', 'processing', 'ready', 'failed')),
	CONSTRAINT "recordings_provider_check" CHECK ("recordings"."provider" in ('laptop', 'cloudflare')),
	CONSTRAINT "recordings_ready_check" CHECK (("recordings"."status" = 'ready') = ("recordings"."ready_at" is not null)),
	CONSTRAINT "recordings_size_check" CHECK ("recordings"."size_bytes" > 0)
);
--> statement-breakpoint
ALTER TABLE "lesson_media" ADD CONSTRAINT "lesson_media_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recordings" ADD CONSTRAINT "recordings_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recordings" ADD CONSTRAINT "recordings_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "recordings_lesson_id_idx" ON "recordings" USING btree ("lesson_id","format","created_at");--> statement-breakpoint
CREATE INDEX "recordings_provider_ref_idx" ON "recordings" USING btree ("provider","provider_ref");