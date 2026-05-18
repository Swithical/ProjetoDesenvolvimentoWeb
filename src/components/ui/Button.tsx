import type { ReactNode } from "react";

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
}

function Button({ children, onClick }: ButtonProps) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "12px 20px",
        border: "none",
        borderRadius: "8px",
        backgroundColor: "#2563eb",
        color: "#fff",
        cursor: "pointer",
        fontSize: "16px",
      }}
    >
      {children}
    </button>
  );
}

export default Button;