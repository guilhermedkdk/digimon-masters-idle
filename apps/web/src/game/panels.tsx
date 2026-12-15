import { classification, fill, type IconArt, sprites, texts, world } from '@dmi/content'
import {
  experienceToNext,
  MAX_DIGIMON_LEVEL,
  naturalStats,
  POTIONS,
  type PotionKind,
} from '@dmi/game'
import type { DigimonView, GameState } from '@dmi/protocol'
import { type CSSProperties, useEffect, useId, useRef, useState } from 'react'
import type { Api } from '../api'
import { isHunting, type NextAction } from '../battle/scene'
import {
  ArtIcon,
  Bar,
  Emblem,
  formatDuration,
  formatNumber,
  GradeGem,
  Icon,
  type IconName,
  LineArt,
  Panel,
  Portrait,
  Steady,
  TamerPortrait,
  useCountUp,
} from '../ui'
import type { Open } from './screens'

type Act = (request: () => Promise<GameState>) => Promise<void>

/** A door in the plate's options menu: the rare ones, like the credits and leaving. */
export type PlateOption = {
  label: string
  hint: string
  art?: IconArt
  icon?: IconName
  tone?: 'out'
  onClick: () => void
}

/** The player's plate: the active Tamer, the account level, the bits and the options menu. */
export function TamerPanel({ state, options }: { state: GameState; options: PlateOption[] }) {
  const tamer = state.tamers.find(({ id }) => id === state.account.activeTamer)
  if (!tamer) return null
  const { level, xp } = state.account
  const percent = Math.floor((xp / experienceToNext(level)) * 100)
  const progress = fill(texts.ui.tamer.toNext, { percent, next: formatNumber(level + 1) })
  return (
    <section className="panel tamer-panel" aria-label={state.account.nickname}>
      <div className="plate-head">
        <TamerMedal
          tamer={tamer.id}
          map={state.farm.map}
          level={level}
          percent={percent}
          title={`${fill(texts.ui.tamer.account, { level: formatNumber(level) })} · ${progress}`}
        />
        <div className="plate-id">
          <p className="tamer-nick">{state.account.nickname}</p>
          <p className="plate-tamer">
            <b>{texts.tamers[tamer.id]}</b> ·{' '}
            <span className="numeric">
              {fill(texts.ui.tamer.tamerLevel, { level: formatNumber(tamer.level) })}
            </span>
          </p>
          <p className="plate-xp numeric">
            <span className="visually-hidden">
              {fill(texts.ui.tamer.account, { level: formatNumber(level) })}:{' '}
            </span>
            {progress}
          </p>
        </div>
      </div>
      <PlateOptions options={options} />
      <Bits value={state.account.bits} />
    </section>
  )
}

/**
 * The Tamer in a round medal over the farmed map, ringed by the account's experience and stamped
 * with its level; the plate and the account window both wear it.
 */
export function TamerMedal(props: {
  tamer: string
  map: string
  level: number
  percent: number
  title?: string
}) {
  const ground = sprites.backgrounds[props.map]
  const style = {
    '--progress': `${props.percent}%`,
    ...(ground ? { '--ground': `url("${ground}")` } : {}),
  } as CSSProperties
  return (
    <span className="tamer-medal" style={style} title={props.title} aria-hidden="true">
      <span className="tamer-medal-face">
        <TamerPortrait tamer={props.tamer} height={128} animate />
      </span>
      <span className="tamer-medal-level numeric">
        <small>{texts.ui.tamer.badge}</small>
        {formatNumber(props.level)}
      </span>
    </span>
  )
}

// The bits tick up to each new total, as the earnings over the field do; a screen reader gets the
// final value whole, the ticking digits are for the eye.
function Bits({ value }: { value: number }) {
  const shown = useCountUp(value)
  return (
    <p className="plate-bits">
      <ArtIcon name="bits" size={30} />
      <span className="plate-bits-value numeric">
        <span className="visually-hidden">{formatNumber(value)}</span>
        <span aria-hidden="true">
          <Steady text={formatNumber(shown)} />
        </span>
      </span>
      <span className="plate-bits-label">{texts.ui.resources.bits}</span>
    </p>
  )
}

// The gear on the plate opens the rare doors; a click elsewhere or Escape closes it.
function PlateOptions({ options }: { options: PlateOption[] }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const menuId = useId()
  useEffect(() => {
    if (!open) return
    const away = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  return (
    <div className="plate-options" ref={box}>
      <button
        type="button"
        className="plate-options-toggle"
        aria-label={texts.ui.nav.options}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(!open)}
      >
        <ArtIcon name="options" size={30} />
      </button>
      {open ? (
        <ul id={menuId} className="plate-options-menu">
          {options.map((option, index) => (
            <li key={option.label} className={option.tone === 'out' ? 'plate-option-out' : ''}>
              <button
                type="button"
                aria-label={option.label}
                aria-describedby={`${menuId}-${index}`}
                onClick={() => {
                  setOpen(false)
                  option.onClick()
                }}
              >
                <span className="plate-option-art">
                  {option.art ? <ArtIcon name={option.art} size={40} /> : null}
                  {option.icon ? <Icon name={option.icon} size={22} /> : null}
                </span>
                <span className="plate-option-words">
                  <strong>{option.label}</strong>
                  <small id={`${menuId}-${index}`}>{option.hint}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

export function IncubatorPanel(props: { state: GameState; now: number; onOpen: Open }) {
  const { state, now, onOpen } = props
  const incubator = state.incubator
  return (
    <Panel title={texts.ui.incubator.title} className="incubator-panel">
      {incubator ? (
        <div className="incubator-slot">
          <span className="incubator-egg">
            <LineArt kind="eggs" line={incubator.line} size={104} />
          </span>
          <GradeGem grade={incubator.grade} upgrade={incubator.upgrade} />
        </div>
      ) : (
        <button
          type="button"
          className="incubator-slot incubator-vacant"
          aria-label={texts.ui.nav.eggs}
          onClick={() => onOpen('eggs')}
        >
          <ArtIcon name="egg" size={64} />
        </button>
      )}
      {incubator ? (
        // The egg hatches by itself on the next request after its time (INV12).
        <div className="incubator-status">
          <p className="incubator-left">
            <span className="incubator-line">{texts.species[incubator.line]}</span>
            <span className="numeric">
              {now >= incubator.readyAt
                ? texts.ui.incubator.hatching
                : fill(texts.ui.incubator.left, { time: formatDuration(incubator.readyAt - now) })}
            </span>
          </p>
          <Bar
            value={Math.min(now, incubator.readyAt) - incubator.startedAt}
            max={incubator.readyAt - incubator.startedAt}
            tone="progress"
            label={texts.ui.incubator.title}
          />
        </div>
      ) : (
        <p className="incubator-empty muted">{texts.ui.incubator.empty}</p>
      )}
    </Panel>
  )
}

const POTION_KINDS = (Object.keys(POTIONS) as PotionKind[]).reverse()

/** The painted flask of each potion kind. */
export const POTION_ICONS: Record<PotionKind, IconArt> = {
  small: 'potion',
  medium: 'potion-medium',
  large: 'potion-large',
  superior: 'potion-superior',
  ultimate: 'potion-ultimate',
}

const healText = (kind: PotionKind) => {
  const { heal, share } = POTIONS[kind]
  return share > 0
    ? fill(texts.ui.potions.healShare, { share: share * 100 })
    : fill(texts.ui.potions.heal, { hp: formatNumber(heal) })
}

const MAX_BUY = 999

/**
 * The automatic potion and the potion shop. The potion runs up to an HP threshold in steps of ten
 * (ECO9); the team drinks the largest potion it holds (ECO10), so no kind is picked for it. The
 * shop sells one kind at a time, in any quantity the bits cover.
 */
export function PotionsControl(props: { state: GameState; act: Act; api: Api }) {
  const { state, act, api } = props
  const [threshold, setThreshold] = useState(state.account.potionThreshold)
  const [kind, setKind] = useState<PotionKind>('small')
  const [quantity, setQuantity] = useState(1)
  const [bought, setBought] = useState<{ text: string; key: number } | null>(null)
  const sliderId = useId()
  useEffect(() => setThreshold(state.account.potionThreshold), [state.account.potionThreshold])
  const save = () => {
    if (threshold !== state.account.potionThreshold) void act(() => api.setPotions({ threshold }))
  }
  const name = texts.ui.potions.names[kind]
  const total = POTIONS[kind].price * quantity
  const setCount = (count: number) =>
    setQuantity(Math.max(1, Math.min(MAX_BUY, Math.floor(count) || 1)))
  const buy = async () => {
    await act(() => api.buyPotions(kind, quantity))
    setBought((current) => ({
      text: fill(texts.ui.potions.bought, { count: formatNumber(quantity), potion: name }),
      key: (current?.key ?? 0) + 1,
    }))
  }
  return (
    <section className="screen-block" aria-label={texts.ui.potions.title}>
      <div className="potion-room">
        <div className="potion-main">
          <div className="screen-block-head">
            <h3 className="screen-block-title">{texts.ui.potions.title}</h3>
          </div>
          <div className="potion-auto" data-off={!state.account.autoPotion}>
            <span className="potion-auto-art">
              <ArtIcon name="auto" size={44} />
            </span>
            <label className="switch">
              <input
                type="checkbox"
                checked={state.account.autoPotion}
                onChange={(event) => act(() => api.setPotions({ auto: event.target.checked }))}
              />
              <span>{texts.ui.potions.auto}</span>
            </label>
            <div className="potion-threshold">
              <label htmlFor={sliderId} className="numeric">
                {fill(texts.ui.potions.threshold, { value: threshold })}
              </label>
              <input
                id={sliderId}
                className="threshold-range"
                style={{ '--value': `${threshold}%` } as CSSProperties}
                type="range"
                min={0}
                max={100}
                step={10}
                value={threshold}
                disabled={!state.account.autoPotion}
                onChange={(event) => setThreshold(Number(event.target.value))}
                onPointerUp={save}
                onKeyUp={save}
              />
            </div>
          </div>
          <ul className="potion-shelf">
            {POTION_KINDS.map((each) => (
              <li key={each}>
                <button
                  type="button"
                  className="potion-tile"
                  aria-pressed={each === kind}
                  onClick={() => setKind(each)}
                >
                  <span className="potion-art">
                    <ArtIcon name={POTION_ICONS[each]} size={52} />
                    <span className="potion-stock numeric" aria-hidden="true">
                      {formatNumber(state.inventory.potions[each])}
                    </span>
                  </span>
                  <span className="visually-hidden">{texts.ui.potions.names[each]}</span>{' '}
                  <span className="visually-hidden">
                    {fill(texts.ui.potions.stock, {
                      count: formatNumber(state.inventory.potions[each]),
                    })}
                  </span>
                  <span className="potion-heal numeric">{healText(each)}</span>
                  <span className="potion-price numeric">
                    <ArtIcon name="bits" size={16} />
                    {formatNumber(POTIONS[each].price)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <article className="potion-panel" aria-label={name}>
          <header className="potion-panel-head">
            <ArtIcon name={POTION_ICONS[kind]} size={40} />
            <span className="potion-panel-name">{name}</span>
            <span className="potion-panel-stock">
              <span className="numeric">{formatNumber(state.inventory.potions[kind])}</span>
              <span className="muted">{texts.ui.potions.inStock}</span>
            </span>
          </header>
          <div className="potion-buy">
            <p className="potion-buy-line numeric">
              <span className="potion-buy-heal">{healText(kind)}</span>
              <span className="potion-buy-price">
                <ArtIcon name="bits" size={20} />
                {fill(texts.ui.potions.price, { price: formatNumber(POTIONS[kind].price) })}
              </span>
            </p>
            <span className="stepper">
              <button
                type="button"
                className="button button-small"
                aria-label={texts.ui.potions.less}
                disabled={quantity <= 1}
                onClick={() => setCount(quantity - 1)}
              >
                −
              </button>
              <input
                type="number"
                className="numeric"
                aria-label={texts.ui.potions.quantity}
                min={1}
                max={MAX_BUY}
                value={quantity}
                onChange={(event) => setCount(Number(event.target.value))}
              />
              <button
                type="button"
                className="button button-small"
                aria-label={texts.ui.potions.more}
                onClick={() => setCount(quantity + 1)}
              >
                +
              </button>
              <button
                type="button"
                className="button button-small"
                aria-label={texts.ui.potions.moreTen}
                onClick={() => setCount(quantity + 10)}
              >
                +10
              </button>
            </span>
            <button
              type="button"
              className="button button-primary"
              aria-label={fill(texts.ui.potions.buyKind, { count: quantity, potion: name })}
              disabled={state.account.bits < total}
              onClick={buy}
            >
              {fill(texts.ui.potions.buy, { price: formatNumber(total) })}
            </button>
            {bought ? (
              <p key={bought.key} className="potion-bought" role="status">
                {bought.text}
              </p>
            ) : null}
          </div>
        </article>
      </div>
    </section>
  )
}

/** How much online farm the map's boss still needs (HUNT5); opens the boss screen (INV17). */
/** The one thing worth doing now, over the battle; nothing shows while the farm just runs. */
export function NextCallout(props: { action: NextAction; onOpen: Open }) {
  const { action, onOpen } = props
  if (action.kind === 'nothing') return null
  const message = (() => {
    switch (action.kind) {
      case 'resume':
        return texts.ui.next.resume
      case 'convert':
        return fill(texts.ui.next.convert, { line: texts.species[action.line] ?? '' })
      case 'incubate':
        return texts.ui.next.incubate
      default: {
        const unknown: never = action
        throw new Error(`Unknown action ${JSON.stringify(unknown)}`)
      }
    }
  })()
  const go = () => {
    if (action.kind === 'resume') onOpen('maps')
    else onOpen('eggs')
  }
  return (
    <div className="next-callout" role="status">
      <span>{message}</span>
      <button className="button button-primary button-small" type="button" onClick={go}>
        {texts.ui.next.go}
      </button>
    </div>
  )
}

/**
 * A Digimon in the painted frame of its affinity: level and portrait in the window, its element in
 * the socket and its name on the plate. The hand adds HP, XP and attributes; `bare` leaves them
 * to the sheet around it.
 */
export function DigimonFace({ digimon, bare }: { digimon: DigimonView; bare?: boolean }) {
  const species = world.species[digimon.species]
  const stats = species
    ? naturalStats({ ...species, level: digimon.level, size: digimon.size })
    : null
  const name = texts.species[digimon.species] ?? digimon.species
  const element = classification[digimon.species]?.element
  const fallen = digimon.hp === 0
  const toNext = experienceToNext(digimon.level)
  const capped = digimon.level >= MAX_DIGIMON_LEVEL
  return (
    <>
      <span className="member-window">
        <span className="member-level numeric">
          {fill(texts.ui.team.level, { level: formatNumber(digimon.level) })}
        </span>
        <span className="member-art">
          <Portrait
            species={digimon.species}
            height={bare ? 176 : 104}
            animate={!fallen}
            {...(bare ? { art: 1.5 } : {})}
          />
        </span>
        {bare ? null : (
          <span className="member-meters">
            <span className="member-meter">
              <span className="member-meter-label">{texts.ui.collection.statNames.hp}</span>
              <Bar
                value={digimon.hp}
                max={digimon.maxHp}
                label={fill(texts.ui.team.hp, { species: name })}
              />
              <span className="numeric">
                {fallen
                  ? texts.ui.team.fallen
                  : `${formatNumber(digimon.hp)}/${formatNumber(digimon.maxHp)}`}
              </span>
            </span>
            <span className="member-meter">
              <span className="member-meter-label">{texts.ui.tamer.xp}</span>
              <Bar
                value={capped ? toNext : digimon.xp}
                max={toNext}
                tone="xp"
                label={fill(texts.ui.team.xp, { species: name })}
              />
              <span className="numeric">
                {capped ? texts.ui.team.maxLevel : `${Math.floor((digimon.xp / toNext) * 100)}%`}
              </span>
            </span>
            {stats ? (
              <span className="member-stats">
                {(['atk', 'ski', 'def'] as const).map((stat) => (
                  <span key={stat}>
                    {texts.ui.collection.statNames[stat]}
                    <span className="numeric">{formatNumber(stats[stat])}</span>
                  </span>
                ))}
              </span>
            ) : null}
          </span>
        )}
      </span>
      <img
        className="member-frame"
        src={`/frames/${species?.affinity ?? 'free'}.webp`}
        alt=""
        draggable={false}
      />
      {element ? (
        <span className="member-element" title={texts.elements[element]}>
          <Emblem kind="element" id={element} />
        </span>
      ) : null}
      <span className="member-name" data-long={longestWord(name) > 11}>
        {name}
      </span>
    </>
  )
}

const longestWord = (name: string) => Math.max(...name.split(' ').map((word) => word.length))

// The frame of a Digimon tells its affinity at a glance.
function affinityOf(digimon: Pick<DigimonView, 'species'>) {
  return world.species[digimon.species]?.affinity ?? 'free'
}

function TeamMember({ digimon, onOpen }: { digimon: DigimonView; onOpen: Open }) {
  const name = texts.species[digimon.species] ?? digimon.species
  return (
    <button
      type="button"
      className={`member ${digimon.hp === 0 ? 'member-fallen' : ''}`}
      data-affinity={affinityOf(digimon)}
      aria-label={fill(texts.ui.dock.open, { species: name })}
      onClick={() => onOpen('team', digimon.id)}
    >
      <DigimonFace digimon={digimon} />
    </button>
  )
}

/**
 * The team in play, fanned in front of the player; a Digimon opens the team panel on its sheet.
 * Editar sets the skill order, Trocar swaps who plays; both wait while a Hunt runs (HUNT10).
 */
export function TeamDock({ state, onOpen }: { state: GameState; onOpen: Open }) {
  const titleId = useId()
  const locked = isHunting(state)
  const slots = [0, 1, 2].map((index) => {
    const id = state.farm.team[index]
    return id ? state.digimon.find((each) => each.id === id) : undefined
  })
  return (
    <section className="dock" aria-labelledby={titleId}>
      <h2 className="visually-hidden" id={titleId}>
        {texts.ui.team.title}
      </h2>
      <ol className="fan">
        {slots.map((digimon, index) => (
          <li
            key={digimon?.id ?? `vacant-${index}`}
            className="fan-slot"
            style={{ '--slot': index } as CSSProperties}
          >
            {digimon ? (
              <TeamMember digimon={digimon} onOpen={onOpen} />
            ) : (
              <button
                type="button"
                className="member member-vacant"
                aria-label={texts.ui.dock.vacant}
                disabled={locked}
                onClick={() => onOpen('swap')}
              >
                <span>{texts.ui.team.empty}</span>
              </button>
            )}
          </li>
        ))}
      </ol>
      <div className="dock-side">
        <div className="dock-actions">
          <button
            type="button"
            className="button dock-action"
            disabled={locked}
            title={locked ? texts.ui.huntsScreen.lockedNote : undefined}
            onClick={() => onOpen('order')}
          >
            <ArtIcon name="edit" size={36} />
            {texts.ui.dock.edit}
          </button>
          <button
            type="button"
            className="button dock-action"
            disabled={locked}
            title={locked ? texts.ui.huntsScreen.lockedNote : undefined}
            onClick={() => onOpen('swap')}
          >
            <ArtIcon name="swap" size={36} />
            {texts.ui.dock.swap}
          </button>
        </div>
      </div>
    </section>
  )
}

/** The right column, held for the chat that comes after the alpha. */
export function ChatPanel() {
  return (
    <section className="panel chat-panel" aria-label={texts.ui.chat.title}>
      <header className="chat-head">
        <ArtIcon name="chat" size={36} />
        <h2>{texts.ui.chat.title}</h2>
        <span className="chat-soon">{texts.ui.chat.soon}</span>
      </header>
      <p className="chat-hint">{texts.ui.chat.hint}</p>
    </section>
  )
}
