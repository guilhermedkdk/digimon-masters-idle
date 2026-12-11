import { texts } from '@dmi/content'

/** The privacy page at /privacidade, open to anyone, signed in or not (LGPD). */
export function Privacy() {
  const page = texts.ui.privacy
  return (
    <main className="privacy">
      <article className="privacy-page">
        <header className="privacy-head">
          <img src="/brand/logo.webp" alt={texts.gameTitle} width={180} />
          <a href="/">{page.back}</a>
        </header>
        <h1>{page.title}</h1>
        <p className="privacy-lead">{page.intro}</p>
        <p className="muted small">{page.updated}</p>

        <section>
          <h2>{page.storedTitle}</h2>
          <div className="privacy-table">
            <table>
              <thead>
                <tr>
                  <th scope="col">{page.columns.data}</th>
                  <th scope="col">{page.columns.purpose}</th>
                  <th scope="col">{page.columns.until}</th>
                </tr>
              </thead>
              <tbody>
                {page.stored.map(([data, purpose, until]) => (
                  <tr key={data}>
                    <td>{data}</td>
                    <td>{purpose}</td>
                    <td>{until}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>{page.storedNote}</p>
        </section>
        <section>
          <h2>{page.cookiesTitle}</h2>
          <p>{page.cookies}</p>
        </section>
        <section>
          <h2>{page.sharingTitle}</h2>
          <p>{page.sharing}</p>
        </section>
        <section>
          <h2>{page.rightsTitle}</h2>
          <p>{page.rights}</p>
        </section>
        <footer className="privacy-foot muted small">
          <p>{texts.ui.credits.fan}</p>
          <p>{texts.ui.credits.rights}</p>
        </footer>
      </article>
    </main>
  )
}
