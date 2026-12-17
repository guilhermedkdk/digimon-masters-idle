import { Assets, type Texture } from 'pixi.js'
import { createSpriteCache } from './battle/sprites'

/**
 * Every texture the site's canvases hold, counted in one place. The battle and the Hub both show
 * the Tamer's strip: counted apart, the one that let go of it would take it from the other.
 */
export const textures = createSpriteCache<Texture>({
  load: (url) => Assets.load<Texture>(url),
  unload: (url) => Assets.unload(url),
})
