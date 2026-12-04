export default function LevelClear({
  level,
  levelName,
  nextLevelName,
  score,
  lives,
  onNext
}) {
  return (
    <div className="game-over-overlay">
      <div
        className="game-over-card won"
        role="dialog"
        aria-modal="true"
        aria-labelledby="level-clear-title"
      >
        <div className="result-icon" aria-hidden="true">
          ◈
        </div>

        <h2 id="level-clear-title">Level {level} restored</h2>

        <p className="result-message">
          The {levelName.toLowerCase()} section of the archive is back. Next up:{" "}
          {nextLevelName.toLowerCase()}.
        </p>

        <div className="result-stats">
          <div>
            <small>Score</small>
            <strong>{score.toLocaleString()}</strong>
          </div>

          <div>
            <small>Lives left</small>
            <strong>{lives}</strong>
          </div>
        </div>

        <button className="start-button" onClick={onNext} autoFocus>
          Start level {level + 1}
        </button>
      </div>
    </div>
  );
}