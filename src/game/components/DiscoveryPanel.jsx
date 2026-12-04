export default function DiscoveryPanel({
  discoveries,
  progress,
  latestDiscovery,
}) {
  // The same invention can sit on several bricks, so list each one once.
  const unique = [...new Map(discoveries.map((d) => [d.name, d])).values()];

  return (
    <aside className="discovery-panel" aria-label="Recovered knowledge">
      <div className="panel-heading">
        <span className="panel-icon" aria-hidden="true">◈</span>
        <div>
          <h3>Humanity Archive</h3>
          <small>Recovered knowledge</small>
        </div>
      </div>

      <div className="restoration-section">
        <div className="section-label">
          <span>Archive restored</span>
          <strong>{progress}%</strong>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-label="Archive restored"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="latest-discovery" aria-live="polite">
        <span className="section-label">Latest discovery</span>

        {latestDiscovery ? (
          // The key replays the reveal animation for every new discovery.
          <div
            className="discovery-card"
            key={latestDiscovery.name}
            data-category={latestDiscovery.category.toLowerCase()}
          >
            <span className="discovery-category">
              {latestDiscovery.category.toLowerCase()}
            </span>

            <h4>{latestDiscovery.name}</h4>

            <span className="discovery-year">{latestDiscovery.year}</span>

            <p>{latestDiscovery.description}</p>
          </div>
        ) : (
          <div className="empty-discovery">
            <span aria-hidden="true">◇</span>
            <p>Nothing recovered yet</p>
            <small>Break a brick to reveal the first discovery.</small>
          </div>
        )}
      </div>

      <div className="archive-list">
        <span className="section-label">Recovered ({unique.length})</span>

        {unique.length === 0 ? (
          <p className="empty-list">Waiting for the first recovery…</p>
        ) : (
          unique
            .slice(-5)
            .reverse()
            .map((item) => (
              <div
                className="archive-item"
                key={item.name}
                data-category={item.category.toLowerCase()}
              >
                <span className="archive-check" aria-hidden="true">✓</span>
                <div>
                  <strong>{item.name}</strong>
                  <small>
                    {item.year}, {item.category.toLowerCase()}
                  </small>
                </div>
              </div>
            ))
        )}
      </div>

      <div className="panel-footer">
        <span className="status-dot" aria-hidden="true" />
        Archive connection stable
      </div>
    </aside>
  );
}