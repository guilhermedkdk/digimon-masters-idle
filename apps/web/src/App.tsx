import { texts } from '@dmi/content'

/** The site root; for now only the title screen. */
export function App() {
  return (
    <main className="home">
      <h1>{texts.gameTitle}</h1>
      <p>{texts.fanProject}</p>
    </main>
  )
}
