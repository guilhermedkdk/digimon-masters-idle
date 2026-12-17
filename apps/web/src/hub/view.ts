import type { HubPointId } from '@dmi/content'
import type { ReactNode } from 'react'

/**
 * The walkable Hub, injected like the battle: `PixiHub` in the browser, a stand-in in tests. It
 * shows `tamer` arriving at the city and calls `onPoint` when the player talks to a point.
 */
export type HubView = (props: { tamer: string; onPoint: (point: HubPointId) => void }) => ReactNode
