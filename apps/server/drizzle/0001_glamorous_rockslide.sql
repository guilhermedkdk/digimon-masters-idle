ALTER TABLE "accounts" ALTER COLUMN "bits" SET DEFAULT 1000;--> statement-breakpoint
ALTER TABLE "accounts" ADD COLUMN "potion" text DEFAULT 'small' NOT NULL;