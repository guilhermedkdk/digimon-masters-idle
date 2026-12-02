CREATE TABLE "accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nickname" text NOT NULL,
	"starter_group" text NOT NULL,
	"active_tamer" text NOT NULL,
	"bits" bigint DEFAULT 0 NOT NULL,
	"potion_threshold" smallint DEFAULT 50 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "accounts_nickname_unique" UNIQUE("nickname")
);
--> statement-breakpoint
CREATE TABLE "allowlist" (
	"discord_id" text PRIMARY KEY NOT NULL,
	"note" text
);
--> statement-breakpoint
CREATE TABLE "boss_wins" (
	"account_id" uuid NOT NULL,
	"map" text NOT NULL,
	"last_win_at" bigint NOT NULL,
	CONSTRAINT "boss_wins_account_id_map_pk" PRIMARY KEY("account_id","map")
);
--> statement-breakpoint
CREATE TABLE "digimon" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"seq" integer GENERATED ALWAYS AS IDENTITY (sequence name "digimon_seq_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"account_id" uuid NOT NULL,
	"species" text NOT NULL,
	"level" integer NOT NULL,
	"xp" bigint DEFAULT 0 NOT NULL,
	"size" smallint NOT NULL,
	"origin_grade" text,
	"origin_upgrade" smallint,
	"hp" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "eggs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"seq" integer GENERATED ALWAYS AS IDENTITY (sequence name "eggs_seq_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"account_id" uuid NOT NULL,
	"line" text NOT NULL,
	"grade" text NOT NULL,
	"upgrade" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "farms" (
	"account_id" uuid PRIMARY KEY NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"map" text NOT NULL,
	"team" uuid[] NOT NULL,
	"status" text NOT NULL,
	"settled_at" bigint NOT NULL,
	"next_battle_at" bigint NOT NULL,
	"battle_index" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "identities" (
	"provider" text NOT NULL,
	"provider_user_id" text NOT NULL,
	"account_id" uuid NOT NULL,
	CONSTRAINT "identities_provider_provider_user_id_pk" PRIMARY KEY("provider","provider_user_id")
);
--> statement-breakpoint
CREATE TABLE "incubations" (
	"account_id" uuid PRIMARY KEY NOT NULL,
	"line" text NOT NULL,
	"grade" text NOT NULL,
	"upgrade" smallint NOT NULL,
	"started_at" bigint NOT NULL,
	"ready_at" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "inventory" (
	"account_id" uuid NOT NULL,
	"item" text NOT NULL,
	"quantity" integer NOT NULL,
	CONSTRAINT "inventory_account_id_item_pk" PRIMARY KEY("account_id","item")
);
--> statement-breakpoint
CREATE TABLE "line_data" (
	"account_id" uuid NOT NULL,
	"line" text NOT NULL,
	"amount" integer NOT NULL,
	CONSTRAINT "line_data_account_id_line_pk" PRIMARY KEY("account_id","line")
);
--> statement-breakpoint
CREATE TABLE "pending_signups" (
	"id" text PRIMARY KEY NOT NULL,
	"provider" text NOT NULL,
	"provider_user_id" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tamers" (
	"account_id" uuid NOT NULL,
	"tamer" text NOT NULL,
	"level" integer DEFAULT 1 NOT NULL,
	"xp" bigint DEFAULT 0 NOT NULL,
	CONSTRAINT "tamers_account_id_tamer_pk" PRIMARY KEY("account_id","tamer")
);
--> statement-breakpoint
ALTER TABLE "boss_wins" ADD CONSTRAINT "boss_wins_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "digimon" ADD CONSTRAINT "digimon_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "eggs" ADD CONSTRAINT "eggs_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "farms" ADD CONSTRAINT "farms_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "identities" ADD CONSTRAINT "identities_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incubations" ADD CONSTRAINT "incubations_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory" ADD CONSTRAINT "inventory_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "line_data" ADD CONSTRAINT "line_data_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tamers" ADD CONSTRAINT "tamers_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;