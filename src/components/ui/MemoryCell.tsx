import { tokens } from "../../styles/tokens";

export type CellState = "idle" | "active" | "correct" | "wrong";

interface MemoryCellProps {
  state: CellState;
  size: number;
  onClick: () => void;
  clickable: boolean;
}

const stateStyles: Record<CellState, { background: string; border: string; transform: string }> = {
  idle: {
    background: tokens.colors.surface,
    border: `1px solid ${tokens.colors.border}`,
    transform: "scale(1)",
  },
  active: {
    background: tokens.colors.accent,
    border: `1px solid ${tokens.colors.accent}`,
    transform: "scale(1.07)",
  },
  correct: {
    background: tokens.colors.accentDim,
    border: `1px solid ${tokens.colors.accentDim}`,
    transform: "scale(1)",
  },
  wrong: {
    background: tokens.colors.error,
    border: `1px solid ${tokens.colors.error}`,
    transform: "scale(1)",
  },
};

function MemoryCell({ state, size, onClick, clickable }: MemoryCellProps) {
  const { background, border, transform } = stateStyles[state];

  return (
    <div
      onClick={clickable ? onClick : undefined}
      style={{
        width: size,
        height: size,
        borderRadius: tokens.radius.sm,
        background,
        border,
        transform,
        cursor: clickable ? "pointer" : "default",
        transition: "background 0.15s, transform 0.12s, border-color 0.15s",
      }}
    />
  );
}

export default MemoryCell;