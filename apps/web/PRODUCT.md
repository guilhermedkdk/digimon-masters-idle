# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Alpha testers picked by the team: Digimon fans who already play idle and MMO games such as
Digimon Masters Online. The main scene, confirmed by the team: the game stays open on a PC monitor,
in a corner, while the player does something else, glancing at the battle now and then and stepping
in to hatch an egg, swap the team or fight a boss. The phone must work fully too: the game design
(`docs/game-design/`, GDD 2) names mobile as the platform focus, so every screen adapts to a phone.

## Product Purpose

Digimon Masters Idle is a fan-made browser idle game. A team of up to three Digimon farms a map on
its own, online or offline; victories earn Data of the defeated line, Data becomes eggs and upgrade
items, eggs hatch Digimon of varied size, and Digimon level up, evolve and fuse. Success in the
alpha: testers come back to see what the farm earned and keep chasing bigger Digimon and higher
stages.

## Positioning

An idle game built around the DMO egg loop: eggs with a visible grade, risky upgrades before
hatching, and a size rolled at hatch that drives power. Combat is real time with a team energy bar
and skills in slot order, driven by a game design team's own formulas.

## Operating Context

- Sessions are glances: open, read what the farm earned while away, act, leave it running.
- A boss battle is the one moment the player watches closely.
- Accounts enter through Discord; the alpha is invite-only.
- Text is pt-BR only.

## Capabilities and Constraints

- Screens (docs/SPEC.md, Interface): sign in, create account (starter group, Tamer, nickname), Hub,
  maps with the farm always visible, team, collection with the Digimon sheet, eggs (Data, exchange,
  upgrade, incubator), items, boss, fusion, credits, and the summary of time away.
- The server decides everything; the client only sends choices and stages the battle from the log.
- Lightness is a requirement: the battle runs in PixiJS at low fps, pauses with the tab hidden, and
  loads sprites only while a Digimon is on screen (near 2 MB each).
- Battle sprites are prerendered 3D Digimon in two diagonals: allies seen from behind, facing
  up-left; enemies from the front, facing down-right.
- Out of the MVP: ranking, market, chat, guild, equipment, shop with real money.

## Brand Commitments

- Name: Digimon Masters Idle (DMI). It must present itself as a fan project and credit the rights
  holders.
- Binding visual references from the team: the key art with the DMI logo (anime and pixel versions),
  a DigiIdle-style dashboard (left profile and team panel, central battle, top navigation, right
  automation panel), and a Digimon DS menu. The direction: the same spirit, original and more
  modern, "as if made for the Switch", not a copy of any of them.
- The sign-in art is provisional: AI-generated at low resolution (1219×941 and 442×941), soft on
  large and high-density screens; the team will replace it with polished, larger versions.

## Evidence on Hand

- Sign-in backgrounds with the logo painted in: `apps/web/public/brand/login-pc.webp` (landscape)
  and `login-mobile.webp` (portrait), from `assets/marca/login-*.png`.
- Sprites of 34 species and 10 Tamers: `apps/web/public/sprites/`, manifest in
  `packages/content/src/sprites.json`.
- No real player data, testimonials or rankings exist; never fabricate them.

## Product Principles

- The farm is always on screen: whatever the player opens, the battle keeps running somewhere.
- A glance must answer "what did I earn and what can I do now".
- The game feels like a game, not a dashboard of forms.
- Numbers come from the server and the game design; the UI never invents or rounds them away.
