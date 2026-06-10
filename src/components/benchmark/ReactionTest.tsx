import { useState } from "react";

function ReactionTest() {
  const [gameState, setGameState] = useState<
    "idle" | "waiting" | "ready" | "finished"
  >("idle");

  const [startTime, setStartTime] = useState(0);

  const [reactionTime, setReactionTime] = useState(0);

  function startGame() {
    setGameState("waiting");

    const randomDelay = Math.floor(Math.random() * 3000) + 2000;

    setTimeout(() => {
      setGameState("ready");

      setStartTime(Date.now());
    }, randomDelay);
  }

  function handleClick() {
    if (gameState === "idle") {
      startGame();
    }

    else if (gameState === "ready") {
      const endTime = Date.now();

      setReactionTime(endTime - startTime);

      setGameState("finished");
    }

    else if (gameState === "finished") {
      setGameState("idle");

      setReactionTime(0);
    }
  }

  return (
    <div
      onClick={handleClick}
      style={{
        height: "400px",
        borderRadius: "12px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        color: "#fff",
        fontSize: "32px",
        fontWeight: "bold",
        userSelect: "none",

        backgroundColor:
          gameState === "ready"
            ? "green"
            : gameState === "waiting"
            ? "red"
            : "#2563eb",
      }}
    >
      {gameState === "idle" && "Clique para começar"}

      {gameState === "waiting" && "Espere o verde..."}

      {gameState === "ready" && "CLIQUE!"}

      {gameState === "finished" &&
        `${reactionTime} ms - Clique para reiniciar`}
    </div>
  );
}

export default ReactionTest;