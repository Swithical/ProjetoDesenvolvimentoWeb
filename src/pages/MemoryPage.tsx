import Container from "../components/layout/Container";
import Section from "../components/layout/Section";
import Button from "../components/ui/Button";
import MemoryTest from "../components/benchmark/MemoryTest";

interface MemoryPageProps {
  onBack: () => void;
}

function MemoryPage({ onBack }: MemoryPageProps) {
  return (
    <Container>
      <Section>
        <Button variant="ghost" onClick={onBack}>
          ← Voltar
        </Button>
      </Section>
      <Section>
        <MemoryTest />
      </Section>
    </Container>
  );
}

export default MemoryPage;