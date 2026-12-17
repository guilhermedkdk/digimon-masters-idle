import { classification, texts, world } from '@dmi/content'
import type { DigimonView } from '@dmi/protocol'
import type { CSSProperties, ReactNode } from 'react'
import { Closeup, Emblem, GradeCrest, LevelSeal } from '../ui'

// The close-up is laid out for a tile of this size and centred in any other.
const ART = { width: 132, height: 108 }

// Shorter names than this are not set any larger.
const SHORT_NAME = 6

// The plate sets a name as large as its length lets it be on the tile.
const plateStyle = (name: string) =>
  ({ '--len': Math.max(name.length, SHORT_NAME) }) as CSSProperties

// The field a tile draws its Digimon on: the close-up over the faint emblem of its element.
function TileField(props: {
  species: string
  width: number
  height: number
  animate?: boolean
  children?: ReactNode
}) {
  const element = classification[props.species]?.element
  return (
    <span className="digi-tile-art digi-field">
      {element ? (
        <img
          className="digi-tile-backdrop"
          src={`/emblems/element-${element}.webp`}
          alt=""
          draggable={false}
        />
      ) : null}
      <Closeup
        species={props.species}
        width={props.width}
        height={props.height}
        animate={props.animate === true}
      />
      {props.children}
    </span>
  )
}

/**
 * A Digimon the player owns as the one tile of the game: its close-up on the field of its affinity
 * with its element faint behind, the level seal, the marks of what it is and its name on the plate.
 * The collection lists them, the box beside the rail offers them and the rail holds the team in
 * them: there `turn`, the place in the skill order, stands hollow over the corner in the marks' stead.
 */
export function DigimonTile(props: {
  digimon: DigimonView
  pressed?: boolean
  disabled?: boolean
  /** Why it cannot be picked, over the close-up. */
  note?: string
  turn?: number
  onClick: () => void
}) {
  const { digimon, pressed, turn } = props
  const affinity = world.species[digimon.species]?.affinity ?? 'free'
  const element = classification[digimon.species]?.element
  const name = texts.species[digimon.species] ?? digimon.species
  return (
    <button
      type="button"
      className="digi-tile"
      data-affinity={affinity}
      data-fallen={digimon.hp === 0}
      aria-pressed={pressed}
      disabled={props.disabled}
      onClick={props.onClick}
    >
      <span className="digi-tile-face">
        <TileField species={digimon.species} {...ART} animate={pressed === true}>
          {turn ? (
            <span className="digi-tile-turn numeric" aria-hidden="true">
              {turn}
            </span>
          ) : null}
        </TileField>
        <LevelSeal level={digimon.level} />
        {turn ? null : (
          <span className="digi-tile-marks">
            <Emblem kind="affinity" id={affinity} size={22} />
            {element ? <Emblem kind="element" id={element} size={22} /> : null}
            {digimon.origin ? <GradeCrest grade={digimon.origin.grade} /> : null}
          </span>
        )}
        {digimon.favorite ? (
          <span className="digi-tile-star">
            <span aria-hidden="true">★</span>
            <span className="visually-hidden">{texts.ui.collection.favorite}</span>
          </span>
        ) : null}
        {props.note ? <span className="digi-tile-note">{props.note}</span> : null}
        <span className="digi-tile-name" style={plateStyle(name)}>
          {name}
        </span>
      </span>
    </button>
  )
}
