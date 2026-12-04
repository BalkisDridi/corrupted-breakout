import { useEffect, useState } from "react";

const BEST_KEY = "break-the-walls-best";

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

export default function GameOver({
  status,
  score,
  discoveries,
  onRetry,
  onHome
}) {
  const won = status === "WIN";
  const uniqueCount = new Set(discoveries.map((d) => d.name)).size;

  const [best, setBest] = useState(readBest);
  const [isNewBest, setIsNewBest] = useState(false);

  useEffect(() => {
    const previous = readBest();

    if (score > previous) {
      try {
        localStorage.setItem(BEST_KEY, String(score));
      } catch {
        // Storage can be blocked; the game still works without it.
      }
      setBest(score);
      if (previous > 0) setIsNewBest(true);
    }
  }, [score]);

  return (
    <div className="game-over-overlay">
      <div
        className={`game-over-card ${won ? "won" : "lost"}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="result-title"
      >
        <div className="result-icon" aria-hidden="true">
          {won ? "◈" : "⚠"}
        </div>

        <h2 id="result-title">
          {won ? "Archive restored" : "System failure"}
        </h2>

        <p className="result-message">
          {won
            ? "Every discovery is back. Humanity's history is whole again."
            : "You ran out of energy and the archive is still corrupted. Ready to try again?"}
        </p>

        <div className="result-stats">
          <div>
            <small>Score</small>
            <strong>{score.toLocaleString()}</strong>
          </div>

          <div>
            <small>Discoveries</small>
            <strong>{uniqueCount}</strong>
          </div>

          <div>
            <small>Best score</small>
            <strong>{best.toLocaleString()}</strong>
          </div>
        </div>

        {isNewBest && <p className="new-best">New best score!</p>}

        <button className="start-button" onClick={onRetry} autoFocus>
          Play again
        </button>

        <button className="secondary-button" onClick={onHome}>
          Main menu
        </button>
      </div>
    </div>
  );
}