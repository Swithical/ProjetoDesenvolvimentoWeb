import type { ReactNode } from "react";

interface SectionProps {
  children: ReactNode;
}

function Section({ children }: SectionProps) {
  return (
    <section
      style={{
        marginBottom: "40px",
      }}
    >
      {children}
    </section>
  );
}

export default Section;