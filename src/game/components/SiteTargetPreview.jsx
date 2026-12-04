import { SITE_MODULES } from "../data/archiveBricks";

export default function SiteTargetPreview({
  discoveries = [],
  sourceMode = "archive",
  onToggleSourceMode,
  brokenModules = [],
  lastBrokenModule = null,
  soundEnabled = true,
  onToggleSound,
}) {
  const yearsMap = new Map();
  for (const item of discoveries) {
    if (!item?.year) continue;
    const existing = yearsMap.get(item.year) || [];
    if (item.name && !existing.includes(item.name)) {
      existing.push(item.name);
    }
    yearsMap.set(item.year, existing);
  }

  const breachedYears = Array.from(yearsMap.entries()).sort(
    ([yearA], [yearB]) => yearA - yearB
  );

  return (
    <section className="site-target-box" aria-label="Target source status">
      <div className="site-target-toolbar">
        <div className="source-switch">
          <button
            type="button"
            className={
              sourceMode === "archive" ? "source-btn active" : "source-btn"
            }
            onClick={() => onToggleSourceMode?.("archive")}
          >
            Archive
          </button>
          <button
            type="button"
            className={
              sourceMode === "webpage" ? "source-btn active" : "source-btn"
            }
            onClick={() => onToggleSourceMode?.("webpage")}
          >
            Breached Years
          </button>
        </div>

        <button
          type="button"
          className="sound-toggle"
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
        >
          SFX: {soundEnabled ? "ON" : "OFF"}
        </button>
      </div>

      {sourceMode === "webpage" ? (
        <div className="breached-years-view" aria-live="polite">
          <div className="section-label">
            <span>&gt; shattered_tech_years</span>
            <strong>{breachedYears.length}</strong>
          </div>

          {breachedYears.length === 0 ? (
            <p className="empty-list">No tech years breached yet</p>
          ) : (
            <div className="breached-years-list">
              {breachedYears.map(([year, techNames]) => (
                <div key={year} className="breached-year-card">
                  <span className="breached-year-badge">{year}</span>
                  <span className="breached-tech-names">
                    {techNames.join(", ")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className={`mock-site mode-${sourceMode}`}>
          {SITE_MODULES.map((mod) => {
            const isDamaged = brokenModules.includes(mod.id);
            const isJustHit = lastBrokenModule === mod.id;

            return (
              <div
                key={mod.id}
                className={`mock-block ${
                  isDamaged ? "is-broken" : "is-intact"
                } ${isJustHit ? "just-hit" : ""}`}
              >
                <span className="mock-tag">{mod.id}</span>
                <span className="mock-label">{mod.label}</span>
                <span className="mock-state">
                  {isDamaged ? "BREACHED" : "INTACT"}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}