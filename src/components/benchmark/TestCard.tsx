interface TestCardProps {
  title: string;
  description: string;
  difficulty: string;
  onStart: () => void;
}

function TestCard({
  title,
  description,
  difficulty,
  onStart,
}: TestCardProps) {
  return (
    <div
      style={{
        border: "1px solid #ddd",
        borderRadius: "12px",
        padding: "20px",
        marginBottom: "20px",
      }}
    >
      <h2>{title}</h2>

      <p>{description}</p>

      <strong>Dificuldade: {difficulty}</strong>

      <br />
      <br />

      <button onClick={onStart}>Iniciar</button>
    </div>
  );
}

export default TestCard;