interface PageTitleProps {
  title: string;
}

function PageTitle({ title }: PageTitleProps) {
  return (
    <h1
      style={{
        fontSize: "32px",
        marginBottom: "24px",
      }}
    >
      {title}
    </h1>
  );
}

export default PageTitle;