-- Sessions and pending signups keep the SHA-256 of their cookie token (base64url, no padding),
-- so a leaked dump signs no one in; hashing the stored tokens keeps everyone signed in.
UPDATE "sessions" SET "id" = rtrim(translate(encode(sha256(convert_to("id", 'UTF8')), 'base64'), '+/', '-_'), '=');
--> statement-breakpoint
UPDATE "pending_signups" SET "id" = rtrim(translate(encode(sha256(convert_to("id", 'UTF8')), 'base64'), '+/', '-_'), '=');
