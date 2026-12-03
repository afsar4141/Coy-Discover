import { useEffect, useRef, useState } from "react";

const THRESHOLD = 110; // px of drag needed to commit a swipe
const EXIT_MS = 280;

export default function SwipeCard({ profile, onSwipe }) {
  const startX = useRef(null);
  const [x, setX] = useState(0);
  const [leaving, setLeaving] = useState(false);

  function fling(direction) {
    if (leaving) return;
    setLeaving(true);
    setX(direction * window.innerWidth);
    setTimeout(() => onSwipe(profile, direction > 0 ? "like" : "pass"), EXIT_MS);
  }

  // Keyboard support for desktop: ← pass, → like
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") fling(1);
      if (e.key === "ArrowLeft") fling(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const onPointerDown = (e) => {
    if (leaving) return;
    startX.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (startX.current !== null) setX(e.clientX - startX.current);
  };
  const onPointerUp = () => {
    if (startX.current === null) return;
    startX.current = null;
    if (x > THRESHOLD) fling(1);
    else if (x < -THRESHOLD) fling(-1);
    else setX(0); // snap back
  };

  const dragging = startX.current !== null;
  const stamp = (v) => ({ opacity: Math.min(Math.max(v / THRESHOLD, 0), 1) });

  return (
    <>
      <article
        className="card"
        style={{
          transform: `translateX(${x}px) rotate(${x / 18}deg)`,
          transition: dragging ? "none" : `transform ${EXIT_MS}ms ease`,
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <img src={profile.photo} alt={profile.name} draggable={false} />
        <span className="stamp like" style={stamp(x)}>LIKE</span>
        <span className="stamp nope" style={stamp(-x)}>NOPE</span>
        <div className="info">
          <h2>{profile.name}, {profile.age}</h2>
          <p>📍 {profile.location}</p>
          <p>{profile.bio}</p>
          <div className="tags">
            {profile.interests.map((t) => <span key={t}>{t}</span>)}
          </div>
        </div>
      </article>

      <div className="actions">
        <button className="round pass" onClick={() => fling(-1)} aria-label="Pass">✕</button>
        <button className="round like" onClick={() => fling(1)} aria-label="Like">♥</button>
      </div>
    </>
  );
}
