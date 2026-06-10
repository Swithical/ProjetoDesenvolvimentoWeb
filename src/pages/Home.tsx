import Container from "../components/layout/Container";
import Section from "../components/layout/Section";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import PageTitle from "../components/ui/PageTitle";
import { tokens } from "../styles/tokens";

interface HomeProps {
  onStartReactionTest: () => void;
  onStartMemoryTest: () => void;
}

function Home({ onStartReactionTest, onStartMemoryTest }: HomeProps) {
  return (
    <Container>
      <PageTitle title="MindSpeed" />
      <Section>
        <Card>
          <div>
            <h2 style={styles.cardTitle}>Reaction Time</h2>
            <p style={styles.cardDescription}>
              Clique o mais rápido possível quando a tela ficar verde.
            </p>
          </div>
          <Button variant="primary" onClick={onStartReactionTest}>
            Iniciar teste
          </Button>
        </Card>

        <Card>
          <div>
            <h2 style={styles.cardTitle}>Visual Memory</h2>
            <p style={styles.cardDescription}>
              Memorize a sequência de células e reproduza na ordem correta.
            </p>
          </div>
          <Button variant="primary" onClick={onStartMemoryTest}>
            Iniciar teste
          </Button>
        </Card>
      </Section>
    </Container>
  );
}

export default Home;

const styles = {
  cardTitle: {
    fontFamily: tokens.font.family,
    fontSize: tokens.font.size.lg,
    fontWeight: 700,
    color: tokens.colors.textPrimary,
    margin: 0,
    marginBottom: tokens.spacing.sm,
  } satisfies React.CSSProperties,
  cardDescription: {
    fontFamily: tokens.font.family,
    fontSize: tokens.font.size.md,
    color: tokens.colors.textMuted,
    margin: 0,
    lineHeight: 1.6,
  } satisfies React.CSSProperties,
};