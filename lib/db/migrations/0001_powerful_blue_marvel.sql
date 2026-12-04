ALTER TYPE "public"."capture_kind" ADD VALUE 'pro_waitlist';--> statement-breakpoint
ALTER TYPE "public"."capture_kind" ADD VALUE 'api_waitlist';--> statement-breakpoint
ALTER TABLE "email_captures" ADD COLUMN "note" text;