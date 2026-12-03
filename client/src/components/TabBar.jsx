const TABS = [
  { id: "home", label: "Home", icon: "🏠" },
  { id: "discover", label: "Discover", icon: "🔥" },
];

export default function TabBar({ active, onChange }) {
  return (
    <nav className="tabbar">
      {TABS.map((t) => (
        <button key={t.id} className={active === t.id ? "on" : ""} onClick={() => onChange(t.id)}>
          <span>{t.icon}</span>
          {t.label}
        </button>
      ))}
    </nav>
  );
}
