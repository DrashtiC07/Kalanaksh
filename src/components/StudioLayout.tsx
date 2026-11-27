export function StudioLayout() {
  return (
    <div className="studio-grid">
      <aside className="panel" aria-label="Pattern controls">
        <h2 className="panel__heading">Controls</h2>
        <div className="placeholder-box">
          Style picker, craft controls, and palette swatches will be wired up in
          Phase 2.
        </div>
      </aside>

      <section className="preview-column" aria-label="Pattern preview and export">
        <div className="panel">
          <div className="preview-toolbar">
            <h2 className="panel__heading" style={{ borderBottom: 0, marginBottom: 0, paddingBottom: 0 }}>
              Preview
            </h2>
            <div className="preview-tabs" role="group" aria-label="Preview mode">
              <button type="button" className="btn btn--active" disabled>
                Tile
              </button>
              <button type="button" className="btn" disabled>
                Wallpaper
              </button>
              <button type="button" className="btn" disabled>
                Website hero
              </button>
            </div>
          </div>

          <div className="preview-canvas" style={{ marginTop: '0.75rem' }}>
            Seamless SVG tile preview will appear here in Phase 2.
          </div>

          <p className="craft-disclaimer" style={{ marginTop: '0.75rem' }}>
            A simple geometric pattern inspired by Gujarat&apos;s textile crafts. Not a
            handmade textile.
          </p>
        </div>

        <div className="panel">
          <h2 className="panel__heading">Export</h2>
          <div className="export-bar">
            <button type="button" className="btn btn--primary" disabled>
              Copy CSS
            </button>
            <button type="button" className="btn" disabled>
              Download SVG
            </button>
            <button type="button" className="btn" disabled>
              Download PNG
            </button>
          </div>
          <pre className="code-preview">
            <code>{`/* CSS background-image snippet will appear here in Phase 2 */`}</code>
          </pre>
        </div>

        <div className="panel">
          <h2 className="panel__heading">About this craft</h2>
          <div className="placeholder-box">
            Craft details, region, community, GI status, and source links will
            appear here alongside each style.
          </div>
        </div>
      </section>
    </div>
  );
}
