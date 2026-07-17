import { useGameStore } from "./store/gameStore";
import { SetupScreen } from "./components/SetupScreen";
import { NightScreen } from "./components/NightScreen";
import { DayScreen } from "./components/DayScreen";
import { GameOverScreen } from "./components/GameOverScreen";
import { Roster } from "./components/Roster";

function App() {
  const phase = useGameStore((s) => s.phase);

  return (
    <div className="app-shell">
      <main className="app-main">
        {phase === "setup" && <SetupScreen />}
        {phase === "night" && <NightScreen />}
        {phase === "day" && <DayScreen />}
        {phase === "gameover" && <GameOverScreen />}
      </main>
      {phase !== "setup" && <Roster />}
    </div>
  );
}

export default App;
