import { ARCHIVE_BRICKS } from "../data/archiveBricks";

export default function StartScreen({ onStart }) {
  const recordsPerLevel = Math.max(1, Math.round(ARCHIVE_BRICKS.length / 3));

  return (
    <main className="start-screen start-banner-screen">
      <div className="scan-line" aria-hidden="true" />

      <section className="hero-banner" aria-label="Archive restoration briefing">
        <div className="hero-banner__main">
          <p className="system-status">
            <span className="status-dot" aria-hidden="true" />
            2046 · Archive offline
          </p>

          <h1>
            Break the <span>Walls</span>
          </h1>

          <p className="start-description">
            Corrupted sector walls have locked away humanity&apos;s historical
            records. Shatter every tile to reveal hidden pixel art and recover
            lost inventions.
          </p>

          <div className="hero-banner__actions">
            <button className="start-button" onClick={onStart} autoFocus>
              Restore the archive
            </button>
          </div>

          <ul className="hero-controls" aria-label="Controls">
            <li>
              <kbd>←</kbd> <kbd>→</kbd> or <kbd>A</kbd> <kbd>D</kbd> Move
            </li>
            <li>
              <kbd>Space</kbd> or Click Launch
            </li>
            <li>
              <kbd>P</kbd> Pause
            </li>
          </ul>
        </div>

        <aside className="hero-banner__aside" aria-label="Archive status and tiles">
          <div className="corruption-box">
            <div className="corruption-header">
              <span>Archive integrity</span>
              <span className="danger-text">Critical</span>
            </div>

            <div
              className="progress-track"
              role="progressbar"
              aria-label="Archive integrity"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={33}
            >
              <div className="progress-fill corruption-fill" />
            </div>

            <p>67% of human history lost</p>
          </div>

          <ul className="how-to" aria-label="Special tiles">
            <li>
              <span className="keys">
                <kbd>?</kbd>
              </span>
              <span>
                Record tiles ({recordsPerLevel} per sector) unlock archive entries
              </span>
            </li>
            <li>
              <span className="keys">
                <kbd>◆</kbd>
              </span>
              <span>Amber tiles detonate neighbouring tiles</span>
            </li>
            <li>
              <span className="keys">
                <kbd>2x</kbd>
              </span>
              <span>Bolted tiles crack and take two hits</span>
            </li>
          </ul>
        </aside>
      </section>
    </main>
  );
}