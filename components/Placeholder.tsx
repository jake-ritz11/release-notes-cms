/**
 * The first load before the list arrives: the toolbar and three releases in the shape they will take, so
 * nothing moves when the real ones replace them. The bars pulse; with reduced motion they hold still.
 */
export function ListPlaceholder() {
  return (
    <div className="placeholder" aria-busy="true" aria-label="Loading releases">
      <div className="toolbar">
        <div className="kinds">
          {[48, 82, 98, 92, 70, 92, 72].map((w, i) => (
            <span key={i} className="bone chip" style={{ width: w }} />
          ))}
        </div>
        <div className="filters">
          <span className="bone field grow" />
          <span className="bone field" style={{ width: 200 }} />
          <span className="bone field" style={{ width: 76 }} />
        </div>
      </div>
      <p className="summary">
        <span className="bone line" style={{ width: 220 }} />
      </p>
      {[0, 1, 2].map((r) => (
        <div key={r} className="release">
          <div className="release-grid">
            <div className="rail">
              <span className="bone line" style={{ width: 96, height: 20 }} />
              <span className="bone line" style={{ width: 80 }} />
              <span className="bone line" style={{ width: 70, marginTop: 14 }} />
              <span className="bone line" style={{ width: 84 }} />
            </div>
            <div className="groups">
              <span className="bone line" style={{ width: 60, marginBottom: 14 }} />
              {[92, 78, 86].map((w, i) => (
                <span key={i} className="bone line" style={{ width: `${w}%` }} />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
