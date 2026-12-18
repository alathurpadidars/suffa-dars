CREATE TABLE "enrolment_subjects" (
	"enrolment_id" uuid NOT NULL,
	"subject_id" uuid NOT NULL,
	CONSTRAINT "enrolment_subjects_enrolment_id_subject_id_pk" PRIMARY KEY("enrolment_id","subject_id")
);
--> statement-breakpoint
CREATE TABLE "enrolments" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"course_id" uuid NOT NULL,
	"batch_id" uuid NOT NULL,
	"plan_id" uuid NOT NULL,
	"track" text NOT NULL,
	"status" text DEFAULT 'pending_payment' NOT NULL,
	"source" text DEFAULT 'paid' NOT NULL,
	"access_until" timestamp with time zone,
	"activated_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "enrolments_track_check" CHECK ("enrolments"."track" in ('men', 'women')),
	CONSTRAINT "enrolments_status_check" CHECK ("enrolments"."status" in ('pending_payment', 'active', 'completed', 'dropped', 'suspended')),
	CONSTRAINT "enrolments_source_check" CHECK ("enrolments"."source" in ('paid', 'manual', 'scholarship')),
	CONSTRAINT "enrolments_active_dates_check" CHECK ("enrolments"."status" = 'pending_payment' or "enrolments"."activated_at" is not null)
);
--> statement-breakpoint
ALTER TABLE "enrolment_subjects" ADD CONSTRAINT "enrolment_subjects_enrolment_id_enrolments_id_fk" FOREIGN KEY ("enrolment_id") REFERENCES "public"."enrolments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrolment_subjects" ADD CONSTRAINT "enrolment_subjects_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrolments" ADD CONSTRAINT "enrolments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrolments" ADD CONSTRAINT "enrolments_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrolments" ADD CONSTRAINT "enrolments_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrolments" ADD CONSTRAINT "enrolments_plan_id_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."plans"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "enrolment_subjects_subject_id_idx" ON "enrolment_subjects" USING btree ("subject_id");--> statement-breakpoint
CREATE UNIQUE INDEX "enrolments_user_course_live_unique" ON "enrolments" USING btree ("user_id","course_id") WHERE "enrolments"."status" in ('pending_payment', 'active', 'suspended');--> statement-breakpoint
CREATE INDEX "enrolments_course_id_idx" ON "enrolments" USING btree ("course_id");--> statement-breakpoint
CREATE INDEX "enrolments_batch_id_idx" ON "enrolments" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "enrolments_plan_id_idx" ON "enrolments" USING btree ("plan_id");--> statement-breakpoint
CREATE INDEX "enrolments_status_created_at_idx" ON "enrolments" USING btree ("status","created_at");