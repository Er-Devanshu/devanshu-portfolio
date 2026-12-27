// Text whose letters rise into place one after another (motion.css). Words never break in the middle, and the parent
// heading needs aria-label={text}, so screen readers hear it whole.
export default function Letters({ text, from = 0 }) {
  let n = from;
  return String(text).split(" ").map((word, w) => (
    <span key={w} aria-hidden="true">
      {w > 0 && " "}
      <span className="letters">{[...word].map((ch, i) => <span key={i} style={{ "--i": n++ }}>{ch}</span>)}</span>
    </span>
  ));
}
