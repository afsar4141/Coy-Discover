/** Shows the user's photo, or a default avatar (their initial) when they have none. */
export default function Avatar({ name = "", photo, size = 96 }) {
  const style = { width: size, height: size, fontSize: size * 0.42 };
  if (photo) return <img className="avatar" style={style} src={photo} alt={name} />;
  return (
    <div className="avatar default" style={style} role="img" aria-label={name}>
      {name.trim().charAt(0).toUpperCase() || "?"}
    </div>
  );
}
