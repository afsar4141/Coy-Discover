import { useCallback, useEffect, useState } from "react";
import { fetchFeed, fetchMatches, sendSwipe } from "../../api/client.js";

/** All Discover state and side effects live here; components stay presentational. */
export function useDiscover() {
  const [feed, setFeed] = useState(null); // null = loading
  const [matches, setMatches] = useState([]);
  const [newMatch, setNewMatch] = useState(null);
  const [error, setError] = useState("");

  const loadFeed = useCallback(
    () => fetchFeed().then(setFeed).catch((e) => setError(e.message)),
    []
  );
  const loadMatches = useCallback(
    () => fetchMatches().then(setMatches).catch((e) => setError(e.message)),
    []
  );

  useEffect(() => {
    loadFeed();
    loadMatches();
  }, [loadFeed, loadMatches]);

  const swipe = useCallback(
    async (profile, action) => {
      setFeed((f) => f.filter((p) => p.id !== profile.id)); // card is already animating out
      try {
        const res = await sendSwipe(profile.id, action);
        if (res.match) {
          setNewMatch(res.profile);
          loadMatches();
        }
      } catch (e) {
        setFeed((f) => [profile, ...f]); // roll back so the swipe isn't silently lost
        setError(`Couldn't save your swipe: ${e.message}`);
      }
    },
    [loadMatches]
  );

  return {
    feed, matches, newMatch, error,
    swipe, reload: loadFeed, loadMatches,
    dismissMatch: () => setNewMatch(null),
    dismissError: () => setError(""),
  };
}
