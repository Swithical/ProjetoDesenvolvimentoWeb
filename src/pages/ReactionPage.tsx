import Container from "../components/layout/Container";
import Section from "../components/layout/Section";

import Button from "../components/ui/Button";

import ReactionTest from "../components/benchmark/ReactionTest";

interface ReactionPageProps {
  onBack: () => void;
}

function ReactionPage({ onBack }: ReactionPageProps) {
  return (
    <Container>
      <Section>
        <Button onClick={onBack}>
          Voltar
        </Button>
      </Section>

      <Section>
        <ReactionTest />
      </Section>
    </Container>
  );
}

export default ReactionPage;