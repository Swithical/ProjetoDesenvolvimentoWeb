import Container from "./components/layout/Container";
import AppHeader from "./components/layout/AppHeader";
import AppFooter from "./components/layout/AppFooter";
import Section from "./components/layout/Section";

import Button from "./components/ui/Button";
import Card from "./components/ui/Card";
import PageTitle from "./components/ui/PageTitle";

function App() {
  return (
    <>
      <AppHeader />

      <main
        style={{
          minHeight: "80vh",
          padding: "40px 0",
        }}
      >
        <Container>
          <PageTitle title="Human Benchmark teste" />

          <Section>
            <Card>
              <h2>Teste de Componentes</h2>

              <p>
                Teste
              </p>

              <Button>Iniciar</Button>
            </Card>
          </Section>
        </Container>
      </main>

      <AppFooter />
    </>
  );
}

export default App;