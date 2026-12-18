// Jeepney code badge styled like a signboard.
// Traditional = yellow plate with ink text, Modern = navy plate with white text.
export default function CodeBadge({ code, type = 'traditional', size = 'md' }) {
  return (
    <span className={`code-badge ${type} ${size}`} aria-label={`Jeepney code ${code}, ${type}`}>
      {code}
    </span>
  );
}
