export default function EmptyState({ emoji, title, text, action }) {
  return (
    <div className="empty">
      <div className="emoji">{emoji}</div>
      <h2>{title}</h2>
      <p className="muted">{text}</p>
      {action && <button className="btn" onClick={action.onClick}>{action.label}</button>}
    </div>
  );
}
