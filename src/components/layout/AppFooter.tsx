import Container from "./Container";

function AppFooter() {
  return (
    <footer
      style={{
        backgroundColor: "#111",
        color: "#fff",
        padding: "20px 0",
        marginTop: "40px",
      }}
    >
      <Container>
        <p>© 2026 - Projeto Benchmark</p>
      </Container>
    </footer>
  );
}

export default AppFooter;