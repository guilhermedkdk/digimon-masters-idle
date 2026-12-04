-- GDD 0.47 (VIT1): max HP becomes twice VIT, so a stored HP keeps its fraction by doubling. The
-- server caps it at the new max HP when it loads the farm, for the rounding of odd VIT.
UPDATE "digimon" SET "hp" = "hp" * 2 WHERE "hp" IS NOT NULL;
