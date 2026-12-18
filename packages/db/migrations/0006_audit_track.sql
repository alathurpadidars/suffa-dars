ALTER TABLE "audit_logs" ADD COLUMN "track" text;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_track_check" CHECK ("audit_logs"."track" in ('men', 'women'));