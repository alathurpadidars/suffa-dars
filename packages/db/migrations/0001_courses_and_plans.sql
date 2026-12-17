CREATE TABLE "batches" (
	"id" uuid PRIMARY KEY NOT NULL,
	"course_id" uuid NOT NULL,
	"code" text NOT NULL,
	"starts_on" date NOT NULL,
	"ends_on" date,
	"status" text DEFAULT 'planned' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "batches_code_unique" UNIQUE("code"),
	CONSTRAINT "batches_code_check" CHECK ("batches"."code" ~ '^[a-z][a-z0-9-]{0,39}$'),
	CONSTRAINT "batches_status_check" CHECK ("batches"."status" in ('planned', 'admissions_open', 'running', 'ended')),
	CONSTRAINT "batches_dates_check" CHECK ("batches"."ends_on" is null or "batches"."ends_on" > "batches"."starts_on")
);
--> statement-breakpoint
CREATE TABLE "course_subjects" (
	"course_id" uuid NOT NULL,
	"subject_id" uuid NOT NULL,
	"year_no" integer DEFAULT 1 NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "course_subjects_course_id_subject_id_pk" PRIMARY KEY("course_id","subject_id"),
	CONSTRAINT "course_subjects_year_no_check" CHECK ("course_subjects"."year_no" between 1 and 10)
);
--> statement-breakpoint
CREATE TABLE "courses" (
	"id" uuid PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"title_en" text NOT NULL,
	"title_ml" text,
	"title_ar" text,
	"summary_en" text,
	"summary_ml" text,
	"audience" text NOT NULL,
	"is_free" boolean DEFAULT false NOT NULL,
	"format" text DEFAULT 'video' NOT NULL,
	"duration_years" integer,
	"status" text DEFAULT 'draft' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "courses_code_unique" UNIQUE("code"),
	CONSTRAINT "courses_code_check" CHECK ("courses"."code" ~ '^[a-z][a-z0-9-]{0,39}$'),
	CONSTRAINT "courses_audience_check" CHECK ("courses"."audience" in ('men', 'women', 'all')),
	CONSTRAINT "courses_format_check" CHECK ("courses"."format" in ('video', 'audio')),
	CONSTRAINT "courses_status_check" CHECK ("courses"."status" in ('draft', 'published', 'archived')),
	CONSTRAINT "courses_duration_years_check" CHECK ("courses"."duration_years" is null or "courses"."duration_years" between 1 and 10),
	CONSTRAINT "courses_paid_track_check" CHECK ("courses"."is_free" or "courses"."audience" in ('men', 'women'))
);
--> statement-breakpoint
CREATE TABLE "lessons" (
	"id" uuid PRIMARY KEY NOT NULL,
	"subject_id" uuid NOT NULL,
	"number" integer NOT NULL,
	"kind" text DEFAULT 'teaching' NOT NULL,
	"title_ar" text,
	"title_ml" text,
	"title_en" text,
	"reference_type" text,
	"reference_value" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lessons_subject_number_unique" UNIQUE("subject_id","number"),
	CONSTRAINT "lessons_number_check" CHECK ("lessons"."number" between 1 and 999),
	CONSTRAINT "lessons_kind_check" CHECK ("lessons"."kind" in ('teaching', 'revision', 'special')),
	CONSTRAINT "lessons_reference_type_check" CHECK ("lessons"."reference_type" in ('bab', 'surah', 'hadith')),
	CONSTRAINT "lessons_reference_check" CHECK (("lessons"."reference_type" is null) = ("lessons"."reference_value" is null))
);
--> statement-breakpoint
CREATE TABLE "plans" (
	"id" uuid PRIMARY KEY NOT NULL,
	"course_id" uuid NOT NULL,
	"months" integer NOT NULL,
	"price_minor" integer NOT NULL,
	"list_price_minor" integer NOT NULL,
	"currency" text DEFAULT 'INR' NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "plans_months_check" CHECK ("plans"."months" between 1 and 24),
	CONSTRAINT "plans_price_minor_check" CHECK ("plans"."price_minor" > 0),
	CONSTRAINT "plans_list_price_minor_check" CHECK ("plans"."list_price_minor" >= "plans"."price_minor"),
	CONSTRAINT "plans_currency_check" CHECK ("plans"."currency" = 'INR'),
	CONSTRAINT "plans_status_check" CHECK ("plans"."status" in ('active', 'retired'))
);
--> statement-breakpoint
CREATE TABLE "subjects" (
	"id" uuid PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"title_en" text NOT NULL,
	"title_ml" text,
	"title_ar" text,
	"kitab_title_ar" text,
	"kitab_title_en" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "subjects_code_unique" UNIQUE("code"),
	CONSTRAINT "subjects_code_check" CHECK ("subjects"."code" ~ '^[A-Z][A-Z0-9_]{0,39}$')
);
--> statement-breakpoint
ALTER TABLE "batches" ADD CONSTRAINT "batches_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_subjects" ADD CONSTRAINT "course_subjects_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_subjects" ADD CONSTRAINT "course_subjects_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lessons" ADD CONSTRAINT "lessons_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plans" ADD CONSTRAINT "plans_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "batches_course_id_idx" ON "batches" USING btree ("course_id");--> statement-breakpoint
CREATE INDEX "course_subjects_subject_id_idx" ON "course_subjects" USING btree ("subject_id");--> statement-breakpoint
CREATE UNIQUE INDEX "plans_course_months_active_unique" ON "plans" USING btree ("course_id","months") WHERE "plans"."status" = 'active';