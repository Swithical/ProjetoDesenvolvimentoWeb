import { useState } from "react";

import AppHeader from "./components/layout/AppHeader";
import AppFooter from "./components/layout/AppFooter";
import Container from "./components/layout/Container";
import Section from "./components/layout/Section";

import PageTitle from "./components/ui/PageTitle";

import TestCard from "./components/benchmark/TestCard";

import useTests from "./hooks/useTests";

function App() {
  const { tests } = useTests();

  const [selectedTest, setSelectedTest] = useState<string>("");

  function handleStartTest(testName: string) {
    setSelectedTest(testName);

    console.log(`Teste iniciado: ${testName}`);
  }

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
          <PageTitle title="MindSpeed" />

          {selectedTest && (
            <p>
              Último teste iniciado: <strong>{selectedTest}</strong>
            </p>
          )}

          <Section>
            {tests.map((test) => (
              <TestCard
                key={test.id}
                title={test.name}
                description={test.description}
                difficulty={test.difficulty}
                onStart={() => handleStartTest(test.name)}
              />
            ))}
          </Section>
        </Container>
      </main>

      <AppFooter />
    </>
  );
}

export default App;