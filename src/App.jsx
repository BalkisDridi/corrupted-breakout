import { useCallback, useEffect, useState } from "react";

import StartScreen from "./game/components/StartScreen";
import GameCanvas from "./game/components/GameCanvas";
import GameHUD from "./game/components/GameHUD";
import DiscoveryPanel from "./game/components/DiscoveryPanel";
import GameOver from "./game/components/GameOver";
import LevelClear from "./game/components/LevelClear";

import "./game/styles/game.css";

const TOTAL_DISCOVERIES = 9;
const LEVEL_NAMES = ["Environment", "Technology", "Space"];
const START_LIVES = 3;

export default function App() {
  const [screen, setScreen] = useState("START");
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(START_LIVES);
  const [discoveries, setDiscoveries] = useState([]);
  const [latestDiscovery, setLatestDiscovery] = useState(null);
  const [gameKey, setGameKey] = useState(0);

  const handleScore = useCallback((points) => {
    setScore((prev) => prev + points);
  }, []);

  const handleLifeLost = useCallback(() => {
    setLives((prev) => Math.max(0, prev - 1));
  }, []);

  const handleDiscover = useCallback((invention) => {
    setLatestDiscovery(invention);

    setDiscoveries((prev) => {
      if (prev.some((item) => item.name === invention.name)) {
        return prev;
      }

      return [...prev, { ...invention, id: invention.name }];
    });
  }, []);

  const handleGameEnd = useCallback(
    (result) => {
      if (result === "WIN" && level < LEVEL_NAMES.length) {
        setScreen("LEVEL_CLEAR");
      } else {
        setScreen(result);
      }
    },
    [level]
  );

  // Safety net: when the third life is gone, the game is over.
  useEffect(() => {
    if (screen === "PLAYING" && lives <= 0) {
      setScreen("LOST");
    }
  }, [screen, lives]);

  const startGame = () => {
    setScore(0);
    setLives(START_LIVES);
    setLevel(1);
    setDiscoveries([]);
    setLatestDiscovery(null);
    setGameKey((prev) => prev + 1);
    setScreen("PLAYING");
  };

  const nextLevel = () => {
    setLevel((prev) => prev + 1);
    setGameKey((prev) => prev + 1);
    setScreen("PLAYING");
  };

  const progress = Math.min(
    100,
    Math.round((discoveries.length / TOTAL_DISCOVERIES) * 100)
  );

  if (screen === "START") {
    return <StartScreen onStart={startGame} />;
  }

  return (
    <main className="game-app">
      <GameHUD score={score} lives={lives} level={level} />

      <div className="game-layout">
        <section className="game-main">
          <div className="arena-heading">
            <div>
              <span className="live-indicator" aria-hidden="true" />
              Restoration chamber {String(level).padStart(3, "0")}
            </div>

            <span>Year 2046</span>
          </div>

          <GameCanvas
            key={gameKey}
            gameKey={gameKey}
            level={level}
            initialLives={lives}
            active={screen === "PLAYING"}
            onScore={handleScore}
            onLifeLost={handleLifeLost}
            onDiscover={handleDiscover}
            onGameEnd={handleGameEnd}
          />
        </section>

        <DiscoveryPanel
          discoveries={discoveries}
          latestDiscovery={latestDiscovery}
          progress={progress}
        />
      </div>

      {screen === "LEVEL_CLEAR" && (
        <LevelClear
          level={level}
          levelName={LEVEL_NAMES[level - 1]}
          nextLevelName={LEVEL_NAMES[level] || ""}
          score={score}
          lives={lives}
          onNext={nextLevel}
        />
      )}

      {(screen === "WIN" || screen === "LOST") && (
        <GameOver
          status={screen}
          score={score}
          discoveries={discoveries}
          onRetry={startGame}
          onHome={() => setScreen("START")}
        />
      )}
    </main>
  );
}