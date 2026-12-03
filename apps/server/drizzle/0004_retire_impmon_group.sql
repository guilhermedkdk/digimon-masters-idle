-- GDD 0.40 drops the solo Impmon group and its Tamers Ai and Mako (D33 to D36). Their accounts move to
-- the Tamers group, from the same season, keeping each Tamer's level.
UPDATE "tamers" SET "tamer" = 'takato' WHERE "tamer" = 'ai';
--> statement-breakpoint
UPDATE "tamers" SET "tamer" = 'henry' WHERE "tamer" = 'mako';
--> statement-breakpoint
UPDATE "accounts" SET "active_tamer" = 'takato' WHERE "active_tamer" = 'ai';
--> statement-breakpoint
UPDATE "accounts" SET "active_tamer" = 'henry' WHERE "active_tamer" = 'mako';
--> statement-breakpoint
UPDATE "accounts" SET "starter_group" = 'tamers' WHERE "starter_group" = 'impmon';
