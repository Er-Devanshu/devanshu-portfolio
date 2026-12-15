import "./SectionTitle.css";

// A large section heading. Words between asterisks in the content are set in orange italics:
// "What I bring to *the table*".
export default function SectionTitle({ id, heading }) {
  const parts = String(heading).split("*");
  return (
    <div className="section-title">
      <h2 id={id}>{parts.map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))}</h2>
    </div>
  );
}
