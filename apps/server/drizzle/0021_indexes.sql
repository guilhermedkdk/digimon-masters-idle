CREATE INDEX "boss_eggs_account_id_seq_index" ON "boss_eggs" USING btree ("account_id","seq");--> statement-breakpoint
CREATE INDEX "digimon_account_id_seq_index" ON "digimon" USING btree ("account_id","seq");--> statement-breakpoint
CREATE INDEX "eggs_account_id_seq_index" ON "eggs" USING btree ("account_id","seq");--> statement-breakpoint
CREATE INDEX "identities_account_id_index" ON "identities" USING btree ("account_id");--> statement-breakpoint
CREATE INDEX "pending_signups_expires_at_index" ON "pending_signups" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "presets_account_id_seq_index" ON "presets" USING btree ("account_id","seq");--> statement-breakpoint
CREATE INDEX "sessions_account_id_index" ON "sessions" USING btree ("account_id");--> statement-breakpoint
CREATE INDEX "sessions_expires_at_index" ON "sessions" USING btree ("expires_at");