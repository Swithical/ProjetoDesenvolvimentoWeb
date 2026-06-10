import type { ReactNode, CSSProperties } from "react";
import { tokens } from "../../styles/tokens";

type ButtonVariant = "primary" | "ghost";

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: ButtonVariant;
  style?: CSSProperties;
}

const variantStyles: Record<ButtonVariant, CSSProperties> = {
  primary: {
    background: tokens.colors.accent,
    color: "#111",
    border: `1px solid ${tokens.colors.accent}`,
  },
  ghost: {
    background: "transparent",
    color: tokens.colors.textPrimary,
    border: `1px solid ${tokens.colors.border}`,
  },
};

function Button({ children, onClick, variant = "ghost", style }: ButtonProps) {
  return (
    <button
      onClick={onClick}
      style={{
        fontFamily: tokens.font.family,
        fontSize: tokens.font.size.sm,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        padding: "10px 28px",
        borderRadius: tokens.radius.md,
        cursor: "pointer",
        transition: "opacity 0.15s",
        ...variantStyles[variant],
        ...style,
      }}
      onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.8")}
      onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
    >
      {children}
    </button>
  );
}

export default Button;