import EmptyState from "./EmptyState.jsx";

export default function MatchesList({ matches }) {
  if (matches.length === 0) {
    return (
      <EmptyState
        emoji="💌"
        title="No matches yet"
        text="When you both like each other, they'll show up here."
      />
    );
  }
  return (
    <ul className="matches">
      {matches.map((m) => (
        <li className="row" key={m.id}>
          <img src={m.photo} alt={m.name} />
          <div>
            <strong>{m.name}, {m.age}</strong>
            <p className="muted">{m.location}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
