function Card({ title, value }) {
  return (
    <div
      style={{
        background: "white",
        padding: "20px",
        borderRadius: "10px",
        boxShadow: "0px 3px 8px rgba(0,0,0,0.1)",
        marginBottom: "20px",
      }}
    >
      <h3 style={{ color: "var(--secondary-color)" }}>{title}</h3>
      <p style={{ fontSize: "22px", color: "var(--primary-color)" }}>{value}</p>
    </div>
  );
}

export default Card;
