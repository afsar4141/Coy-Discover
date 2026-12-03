import { useEffect, useState } from "react";
import { useDiscover } from "./useDiscover.js";
import SwipeCard from "./SwipeCard.jsx";
import MatchOverlay from "./MatchOverlay.jsx";
import MatchesList from "./MatchesList.jsx";
import EmptyState from "./EmptyState.jsx";

export default function DiscoverTab() {
  const d = useDiscover();
  const [view, setView] = useState("swipe");

  useEffect(() => {
    if (view === "matches") d.loadMatches();
  }, [view]); // eslint-disable-line react-hooks/exhaustive-deps

  const [top, next] = d.feed || [];

  return (
    <div className="discover">
      <header className="seg">
        <button className={view === "swipe" ? "on" : ""} onClick={() => setView("swipe")}>
          Swipe
        </button>
        <button className={view === "matches" ? "on" : ""} onClick={() => setView("matches")}>
          Matches {d.matches.length > 0 && <b>{d.matches.length}</b>}
        </button>
      </header>

      {d.error && (
        <div className="error" role="alert" onClick={d.dismissError}>
          {d.error} <u>Dismiss</u>
        </div>
      )}

      {view === "swipe" && (
        <div className="stage">
          {d.feed === null && !d.error && <p className="muted center">Loading…</p>}
          {d.feed && !top && (
            <EmptyState
              emoji="🎉"
              title="You're all caught up"
              text="No more profiles right now. Check back later!"
              action={{ label: "Refresh", onClick: d.reload }}
            />
          )}
          {next && <div className="card behind"><img src={next.photo} alt="" /></div>}
          {top && <SwipeCard key={top.id} profile={top} onSwipe={d.swipe} />}
        </div>
      )}

      {view === "matches" && <MatchesList matches={d.matches} />}

      {d.newMatch && (
        <MatchOverlay
          profile={d.newMatch}
          onKeepSwiping={d.dismissMatch}
          onViewMatches={() => { d.dismissMatch(); setView("matches"); }}
        />
      )}
    </div>
  );
}
