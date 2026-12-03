export default function MatchOverlay({ profile, onViewMatches, onKeepSwiping }) {
  return (
    <div className="match-overlay" role="dialog" aria-label="It's a match">
      <h1>It's a match!</h1>
      <p>You and {profile.name} liked each other.</p>
      <img src={profile.photo} alt={profile.name} />
      <button className="btn" onClick={onViewMatches}>View matches</button>
      <button className="btn ghost" onClick={onKeepSwiping}>Keep swiping</button>
    </div>
  );
}
