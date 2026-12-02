---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Game client

Mode: operate. Audience: alpha testers with the game open on a PC monitor in a corner, glancing; the
phone must work fully. Task: read what the farm earned, keep the team healthy, hatch and upgrade eggs,
swap the team, fight a boss, leave it running. Hard constraint from the owner: the game screen never
scrolls; every menu opens as a panel that rises over the lower centre while the battle stays live above.

## Direction contract

THESIS: The game is a table seen from above: the battle runs on a felt field, the team in play sits in
front of the player as three fanned, overlapping portrait rectangles, and every tool lies around the
field. It refuses the neon Digivice HUD (the replaced world) and any card-game vocabulary: the
rectangles show Digimon, the game is not a card game.

OWN-WORLD: slate felt ground (#23303f to #18222e) with a faint grain; panels as quiet dark wells with
one hairline rim; Digimon rectangles in warm white stock with a thick frame in the line's colour (red,
blue, yellow, green, purple); gold (#f2c230) only for the primary action, new earnings and badges;
painted glossy icons from assets/icones on raised rounded buttons. Saira Condensed for names, numbers
and labels; Saira for running text. Segmented energy bar, rounded HP and XP bars.

STORY: one glance answers "what did I earn and what can I do now": earnings top left, the team's HP
and XP in front, the menu one click away; clicking the team opens its panel, clicking a Digimon opens
its sheet.

FIRST VIEWPORT: 1440x900, no scroll. Top bar over left and centre: logo, session earnings, resource
chips. Left column 260px: Tamer, menu buttons in two columns (Equipe, Ovos, Mapas, Coleção, Tamers,
Boss), incubator. Centre: the battle field (map name and chips above, energy bar at its foot), then the
team fan with Editar and Trocar beside it. Right column 304px, full height: chat, reserved (out of the
MVP). A menu rises over the lower centre; the field shrinks above it and keeps running. Phone: battle
on top, team fan below, menu as a bottom bar, panels as bottom sheets.

FORM: card-table playmat, my candidate 1 (the pick), chosen over assigned candidate 5; seed a3e0148a.
Revised with the owner after HTML comps (.impeccable/mocks/decision/mesa2.html): no card-game labels,
menu left, chat column right, fan of three with Editar and Trocar. Raise from the ticket wallet:
outcomes stamp, nothing vanishes. Raise from the design annual: one type family carries everything.
Signature interaction: the fan spreads on hover and a hovered Digimon lifts; earnings tick in gold and
stay lit until seen. Motion: a menu panel rises from the bottom in 240ms while the field eases smaller.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
