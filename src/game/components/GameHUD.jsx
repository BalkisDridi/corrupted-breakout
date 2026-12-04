const MAX_LIVES = 3;

export default function GameHUD({ score = 0, lives = MAX_LIVES, level = 1 }) {
  const safeLives = Math.max(0, Math.min(MAX_LIVES, Number(lives) || 0));

  return (
    <header className="game-hud">
      <div className="hud-brand">
        <span className="brand-icon" aria-hidden="true">
          ◈
        </span>
        <div>
          <strong>Humanity Archive</strong>
          <small>Restoration system, 2046</small>
        </div>
      </div>

      <div className="hud-stat">
        <small>Level</small>
        <strong>{String(level).padStart(2, "0")}</strong>
      </div>

      <div className="hud-stat">
        <small>Score</small>
        <strong key={score} className="score-value">
          {Number(score).toLocaleString()}
        </strong>
      </div>

      <div className="hud-stat">
        <small>Lives</small>
        <div
          className="lives-display"
          role="img"
          aria-label={`${safeLives} of ${MAX_LIVES} lives left`}
        >
          {Array.from({ length: MAX_LIVES }, (_, i) => (
            <span
              key={i}
              className={i < safeLives ? "life" : "life lost"}
            />
          ))}
        </div>
      </div>
    </header>
  );
}