const test = require("node:test");
const assert = require("node:assert/strict");
const MemoryStore = require("../src/store/MemoryStore");
const { createSeedState } = require("../src/data/seed");
const { createDiscoveryService } = require("../src/services/discoveryService");

const config = { currentUserId: "me", feedDefaultLimit: 20, feedMaxLimit: 50 };

function setup() {
  const store = new MemoryStore(createSeedState);
  const service = createDiscoveryService(store, config);
  const [liker] = store.state.incomingLikes;
  const nonLiker = store.state.profiles.find((p) => !store.state.incomingLikes.includes(p.id)).id;
  return { store, service, liker, nonLiker };
}

test("seed has at least 30 profiles and some who already liked the user", () => {
  const { store } = setup();
  assert.ok(store.state.profiles.length >= 30);
  assert.ok(store.state.incomingLikes.length > 0);
});

test("liking someone who already liked you creates a match", () => {
  const { service, liker } = setup();
  const res = service.swipe({ profileId: liker, action: "like" });
  assert.equal(res.match, true);
  assert.equal(service.getMatches().length, 1);
});

test("liking someone who has NOT liked you does not match", () => {
  const { service, nonLiker } = setup();
  assert.equal(service.swipe({ profileId: nonLiker, action: "like" }).match, false);
  assert.equal(service.getMatches().length, 0);
});

test("passing on someone who liked you never matches", () => {
  const { service, liker } = setup();
  assert.equal(service.swipe({ profileId: liker, action: "pass" }).match, false);
  assert.equal(service.getMatches().length, 0);
});

test("a swiped profile never appears in the feed again", () => {
  const { service, liker, nonLiker } = setup();
  service.swipe({ profileId: liker, action: "like" });
  service.swipe({ profileId: nonLiker, action: "pass" });
  const ids = service.getFeed({ limit: 50 }).map((p) => p.id);
  assert.ok(!ids.includes(liker) && !ids.includes(nonLiker));
});

test("feed empties once every profile is swiped", () => {
  const { store, service } = setup();
  store.state.profiles.forEach((p) => service.swipe({ profileId: p.id, action: "pass" }));
  assert.deepEqual(service.getFeed(), []);
});

test("swiping is idempotent: no duplicate records, outcome unchanged", () => {
  const { store, service, liker } = setup();
  service.swipe({ profileId: liker, action: "like" });
  const again = service.swipe({ profileId: liker, action: "pass" });
  assert.equal(again.match, true);
  assert.equal(store.state.swipes.length, 1);
  assert.equal(store.state.matches.length, 1);
});

test("privacy: API payloads never reveal who liked the user", () => {
  const { service, liker } = setup();
  const feed = service.getFeed({ limit: 50 });
  for (const p of feed) {
    assert.deepEqual(Object.keys(p).sort(), ["age", "bio", "id", "interests", "location", "name", "photo"]);
  }
  assert.ok(feed.some((p) => p.id === liker));
  assert.deepEqual(service.getMatches(), []);
});

test("validation: bad action, missing id, unknown profile", () => {
  const { service } = setup();
  assert.throws(() => service.swipe({ profileId: "p01", action: "super" }), { status: 400 });
  assert.throws(() => service.swipe({ action: "like" }), { status: 400 });
  assert.throws(() => service.swipe({ profileId: "nope", action: "like" }), { status: 404 });
});
