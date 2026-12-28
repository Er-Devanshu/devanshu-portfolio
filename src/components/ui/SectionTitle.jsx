import "./SectionTitle.css";

// Words between asterisks in the content are set in the accent colour: "What I bring to *the table*".
export function Accented({ text }) {
  return String(text).split("*").map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));
}

// A large section heading.
export default function SectionTitle({ id, heading }) {
  return (
    <div className="section-title">
      <h2 id={id}><Accented text={heading} /></h2>
    </div>
  );
}
