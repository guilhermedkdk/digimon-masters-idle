---

version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Game client

Mode: operate. Audience: alpha testers with the game open on a PC monitor in a corner, glancing; the
phone must work fully. Task: read what the farm earned, keep the team healthy, hatch and upgrade eggs,
swap the team, fight a boss, leave it running.

## Direction contract

THESIS: The game is a Digivice: every panel is a screen of the device and the farm battle is its live
main display. It refuses the admin dashboard of forms and a DigiIdle clone.

OWN-WORLD: night-blue ground; device panels in deep navy with a faint cyan grid; chamfered corners
from authored SVG frames with neon cyan rims; a magenta title tab per panel; gold only for primary
actions and the logo; segmented HP and energy bars. Pixel display face only at 20px and up (nickname, battle result); a
squared tech face for numbers, tabs, buttons and text. Revised in the build: below 20px the pixel
face merged 5 with S, C with O and G with 8, and numbers are what the player reads most.

STORY: one glance answers "what did I earn and what can I do now"; one tap acts; the farm never
leaves the screen.

FIRST VIEWPORT: 1440x900. Logo and icon menu across the top. Left column: Tamer, bits, Data, team
with HP. Center: the battle display, map tab above, farm log with the session total below. Right:
incubator, potions, the next action. Phone: battle display full width on top, screens as tabs below.

FORM: Digivice DS menu, my candidate 1, chosen as the pick over assigned candidate 4; seed 61571e47.
Raise from the gate board: a new value stays lit until seen. Raise from the vertical feed: on the
phone the battle display owns the viewport. Raise from airport wayfinding: one next action at a time.
Signature interaction: new earnings tick up in gold and stay lit until the player looks. Motion:
screens switch with one quick sideways slide.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
