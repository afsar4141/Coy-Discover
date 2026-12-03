const AppError = require("../errors/AppError");

const ACTIONS = new Set(["like", "pass"]);

/** Whitelist of fields that may leave the server. Never add like-status here. */
const toPublic = ({ id, name, age, photo, bio, location, interests }) => ({
  id, name, age, photo, bio, location, interests,
});

function createDiscoveryService(store, { currentUserId, feedDefaultLimit, feedMaxLimit }) {
  /** Profiles the user has not swiped on yet, in stable order. */
  function getFeed({ limit } = {}) {
    const size = Math.min(Math.max(Number(limit) || feedDefaultLimit, 1), feedMaxLimit);
    const { profiles, swipes } = store.state;
    const swiped = new Set(swipes.map((s) => s.profileId));
    return profiles.filter((p) => !swiped.has(p.id)).slice(0, size).map(toPublic);
  }

  /**
   * Records a like/pass. A match happens only if the user LIKES a profile that
   * has already liked them. Swiping is idempotent: re-swiping returns the
   * original outcome and never creates a second record.
   */
  function swipe({ profileId, action }) {
    if (!ACTIONS.has(action)) {
      throw new AppError(400, `action must be one of: ${[...ACTIONS].join(", ")}`);
    }
    if (typeof profileId !== "string" || !profileId) {
      throw new AppError(400, "profileId is required");
    }
    const state = store.state;
    const profile = state.profiles.find((p) => p.id === profileId);
    if (!profile || profileId === currentUserId) {
      throw new AppError(404, "Profile not found");
    }

    const previous = state.swipes.find((s) => s.profileId === profileId);
    if (previous) {
      return { match: previous.matched, profile: previous.matched ? toPublic(profile) : undefined };
    }

    const matched = action === "like" && state.incomingLikes.includes(profileId);
    const at = new Date().toISOString();
    state.swipes.push({ profileId, action, matched, at });
    if (matched) state.matches.push({ profileId, at });
    store.save();

    // The profile is only returned on a match, i.e. when the like is mutual.
    return { match: matched, profile: matched ? toPublic(profile) : undefined };
  }

  /** Mutual matches only, newest first. */
  function getMatches() {
    const { profiles, matches } = store.state;
    return [...matches]
      .sort((a, b) => b.at.localeCompare(a.at))
      .map((m) => ({ ...toPublic(profiles.find((p) => p.id === m.profileId)), matchedAt: m.at }));
  }

  return { getFeed, swipe, getMatches };
}

module.exports = { createDiscoveryService, toPublic };
