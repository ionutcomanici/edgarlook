CREATE TYPE "public"."capture_kind" AS ENUM('alert', 'coverage_request');--> statement-breakpoint
CREATE TABLE "email_captures" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"ticker" text NOT NULL,
	"kind" "capture_kind" NOT NULL,
	"confirmed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "email_log" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text,
	"ticker" text,
	"kind" text NOT NULL,
	"status" text NOT NULL,
	"provider_id" text,
	"sent_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "one_capture" ON "email_captures" USING btree ("email","ticker","kind");