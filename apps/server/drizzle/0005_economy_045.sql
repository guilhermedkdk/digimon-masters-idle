CREATE TABLE "milestone_claims" (
	"account_id" uuid NOT NULL,
	"track" text NOT NULL,
	"level" integer NOT NULL,
	CONSTRAINT "milestone_claims_account_id_track_level_pk" PRIMARY KEY("account_id","track","level")
);
--> statement-breakpoint
CREATE TABLE "presets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"seq" integer GENERATED ALWAYS AS IDENTITY (sequence name "presets_seq_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"account_id" uuid NOT NULL,
	"name" text NOT NULL,
	"team" uuid[] NOT NULL,
	"skill_order" uuid[] NOT NULL,
	"tamer" text NOT NULL,
	"potion" text NOT NULL,
	"potion_threshold" smallint NOT NULL,
	"auto_potion" boolean NOT NULL
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD COLUMN "level" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "accounts" ADD COLUMN "xp" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "accounts" ADD COLUMN "potion" text DEFAULT 'small' NOT NULL;--> statement-breakpoint
ALTER TABLE "accounts" ADD COLUMN "auto_potion" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "accounts" ADD COLUMN "last_seen_at" bigint;--> statement-breakpoint
ALTER TABLE "digimon" ADD COLUMN "favorite" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "eggs" ADD COLUMN "favorite" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "farms" ADD COLUMN "offline_day" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "farms" ADD COLUMN "offline_used_ms" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "milestone_claims" ADD CONSTRAINT "milestone_claims_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "presets" ADD CONSTRAINT "presets_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;