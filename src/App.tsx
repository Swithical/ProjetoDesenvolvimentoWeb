import { useState } from "react";
import Home from "./pages/Home";
import MemoryPage from "./pages/MemoryPage";
import ReactionPage from "./pages/ReactionPage";

type Page = "home" | "memory" | "reaction";

function App() {
  const [page, setPage] = useState<Page>("home");

  if (page === "memory") {
    return <MemoryPage onBack={() => setPage("home")} />;
  }

  if (page === "reaction") {
    return <ReactionPage onBack={() => setPage("home")} />;
  }

  return (
    <Home
      onStartMemoryTest={() => setPage("memory")}
      onStartReactionTest={() => setPage("reaction")}
    />
  );
}

export default App;