import { useCallback, useEffect, useRef, useState } from "react";
import Card from "../ui/Card";
import MemoryCell, { type CellState } from "../ui/MemoryCell";
import { tokens } from "../../styles/tokens";

// ─── tipos ────────────────────────────────────────────────────────────────────

type Phase = "showing" | "input" | "correct" | "gameover";

// ─── constantes ───────────────────────────────────────────────────────────────

const SHOW_DURATION_MS = 600;
const SHOW_PAUSE_MS = 320;
const PRE_SEQUENCE_DELAY_MS = 800;
const NEXT_LEVEL_DELAY_MS = 800;

// ─── helpers ──────────────────────────────────────────────────────────────────

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getGridCols(level: number): number {
  return level >= 7 ? 4 : 3;
}

function getCellSize(cols: number): number {
  return cols === 4 ? 76 : 100;
}

/** Fisher-Yates shuffle, retorna os primeiros `len` índices */
function generateSequence(len: number, total: number): number[] {
  const arr = Array.from({ length: total }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, len);
}

const PHASE_MESSAGE: Record<Phase, string> = {
  showing: "Memorize a sequência!",
  input: "Clique na ordem correta!",
  correct: "Acertou! ▲",
  gameover: "", // preenchido dinamicamente
};

// ─── componente ───────────────────────────────────────────────────────────────

function MemoryTest() {
  const [level, setLevel] = useState(1);
  const [bestLevel, setBestLevel] = useState(0);
  const [phase, setPhase] = useState<Phase>("showing");
  const [sequence, setSequence] = useState<number[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [activeCell, setActiveCell] = useState<number | null>(null);
  const [wrongCell, setWrongCell] = useState<number | null>(null);

  const cancelRef = useRef(false);

  const playSequence = useCallback(async (seq: number[]) => {
    cancelRef.current = false;
    setPhase("showing");
    setActiveCell(null);

    await sleep(PRE_SEQUENCE_DELAY_MS);

    for (let i = 0; i < seq.length; i++) {
      if (cancelRef.current) return;
      setActiveCell(seq[i]);
      await sleep(SHOW_DURATION_MS);

      if (cancelRef.current) return;
      setActiveCell(null);

      if (i < seq.length - 1) await sleep(SHOW_PAUSE_MS);
    }

    if (!cancelRef.current) setPhase("input");
  }, []);

  const startLevel = useCallback(
    (lvl: number) => {
      cancelRef.current = true;

      const cols = getGridCols(lvl);
      const total = cols * cols;
      const seq = generateSequence(lvl, total);

      setLevel(lvl);
      setSequence(seq);
      setSelected([]);
      setWrongCell(null);
      setActiveCell(null);
      setPhase("showing");

      setTimeout(() => playSequence(seq), 0);
    },
    [playSequence]
  );

  useEffect(() => {
    startLevel(1);
    return () => {
      cancelRef.current = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCellClick(index: number) {
    if (phase !== "input") return;

    const expected = sequence[selected.length];

    if (index !== expected) {
      setWrongCell(index);
      setActiveCell(expected);
      setPhase("gameover");
      setBestLevel((prev) => Math.max(prev, level));
      return;
    }

    const nextSelected = [...selected, index];
    setSelected(nextSelected);

    if (nextSelected.length === sequence.length) {
      setPhase("correct");
      await sleep(NEXT_LEVEL_DELAY_MS);
      startLevel(level + 1);
    }
  }

  function restartGame() {
    setBestLevel((prev) => Math.max(prev, level));
    startLevel(1);
  }

  // ─── estado de cada célula ──────────────────────────────────────────────────

  function getCellState(index: number): CellState {
    if (activeCell === index) return "active";
    if (wrongCell === index) return "wrong";
    if (selected.includes(index)) return "correct";
    return "idle";
  }

  // ─── render ─────────────────────────────────────────────────────────────────

  const cols = getGridCols(level);
  const cellSize = getCellSize(cols);
  const message =
    phase === "gameover"
      ? `Fim de jogo! Você chegou ao nível ${level}`
      : PHASE_MESSAGE[phase];

  return (
    <Card style={{ alignItems: "center", gap: tokens.spacing.lg }}>
      {/* HUD */}
      <div style={styles.hud}>
        <div style={styles.stat}>
          <span style={styles.statLabel}>Nível</span>
          <span style={styles.statValue}>{level}</span>
        </div>
        <div style={styles.divider} />
        <div style={styles.stat}>
          <span style={styles.statLabel}>Melhor</span>
          <span style={styles.statValue}>{bestLevel > 0 ? bestLevel : "—"}</span>
        </div>
      </div>

      {/* Mensagem de status */}
      <p style={styles.message}>{message}</p>

      {/* Indicadores de progresso da sequência */}
      <div style={styles.progressRow}>
        {sequence.map((_, i) => (
          <div
            key={i}
            style={{
              ...styles.progressDot,
              background: i < selected.length ? tokens.colors.accent : tokens.colors.border,
              border: `1px solid ${i < selected.length ? tokens.colors.accent : tokens.colors.borderHover}`,
            }}
          />
        ))}
      </div>

      {/* Grid de células */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
          gap: tokens.spacing.sm,
        }}
      >
        {Array.from({ length: cols * cols }).map((_, index) => (
          <MemoryCell
            key={index}
            state={getCellState(index)}
            size={cellSize}
            onClick={() => handleCellClick(index)}
            clickable={phase === "input"}
          />
        ))}
      </div>

      {/* Botão de reinício */}
      {phase === "gameover" && (
        <button style={styles.button} onClick={restartGame}>
          Jogar novamente
        </button>
      )}
    </Card>
  );
}

export default MemoryTest;

// ─── estilos locais ───────────────────────────────────────────────────────────

const styles = {
  hud: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacing.xl,
  } satisfies React.CSSProperties,
  stat: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    gap: tokens.spacing.xs,
  } satisfies React.CSSProperties,
  statLabel: {
    fontSize: tokens.font.size.xs,
    letterSpacing: "0.12em",
    textTransform: "uppercase" as const,
    color: tokens.colors.textMuted,
  } satisfies React.CSSProperties,
  statValue: {
    fontSize: tokens.font.size.xl,
    fontWeight: 700,
    lineHeight: 1,
    color: tokens.colors.textPrimary,
  } satisfies React.CSSProperties,
  divider: {
    width: 1,
    height: 40,
    background: tokens.colors.border,
  } satisfies React.CSSProperties,
  message: {
    fontSize: tokens.font.size.md,
    color: tokens.colors.textMuted,
    letterSpacing: "0.04em",
    minHeight: 20,
    margin: 0,
  } satisfies React.CSSProperties,
  progressRow: {
    display: "flex",
    gap: 5,
    flexWrap: "wrap" as const,
    justifyContent: "center",
    maxWidth: 400,
    minHeight: 14,
  } satisfies React.CSSProperties,
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    transition: "background 0.2s",
  } satisfies React.CSSProperties,
  button: {
    fontFamily: tokens.font.family,
    fontSize: tokens.font.size.sm,
    letterSpacing: "0.08em",
    textTransform: "uppercase" as const,
    background: "transparent",
    color: tokens.colors.textPrimary,
    border: `1px solid ${tokens.colors.border}`,
    padding: "10px 28px",
    borderRadius: tokens.radius.md,
    cursor: "pointer",
  } satisfies React.CSSProperties,
};