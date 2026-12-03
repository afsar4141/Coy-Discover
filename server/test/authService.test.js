const test = require("node:test");
const assert = require("node:assert/strict");
const MemoryStore = require("../src/store/MemoryStore");
const { createSeedState } = require("../src/data/seed");
const { createAuthService } = require("../src/services/authService");

const config = { sessionTtlDays: 7, maxPhotoLength: 200_000 };
const PHOTO = "data:image/png;base64,iVBORw0KGgo=";
const valid = { name: "Asha Rao", email: "Asha@Example.com", password: "supersecret1" };

const setup = () => {
  const store = new MemoryStore(createSeedState);
  return { store, auth: createAuthService(store, config) };
};

test("signup returns a token and a public user (no password data)", async () => {
  const { auth } = setup();
  const { token, user } = await auth.signup(valid);
  assert.ok(token.length >= 32);
  assert.deepEqual(Object.keys(user).sort(), ["email", "id", "name", "photo"]);
  assert.equal(user.email, "asha@example.com"); // normalised
});

test("signup without a photo stores null so the UI shows the default avatar", async () => {
  const { auth } = setup();
  assert.equal((await auth.signup(valid)).user.photo, null);
});

test("signup keeps a valid uploaded photo", async () => {
  const { auth } = setup();
  assert.equal((await auth.signup({ ...valid, photo: PHOTO })).user.photo, PHOTO);
});

test("password is stored hashed, never in plain text", async () => {
  const { store, auth } = setup();
  await auth.signup(valid);
  const saved = JSON.stringify(store.state.users);
  assert.ok(!saved.includes(valid.password));
  assert.match(store.state.users[0].passwordHash, /^[0-9a-f]{32}:[0-9a-f]{128}$/);
});

test("duplicate email is rejected (case-insensitive)", async () => {
  const { auth } = setup();
  await auth.signup(valid);
  await assert.rejects(auth.signup({ ...valid, email: "ASHA@example.com" }), { status: 409 });
});

test("signup validation: name, email, password, photo", async () => {
  const { auth } = setup();
  await assert.rejects(auth.signup({ ...valid, name: "A" }), { status: 400 });
  await assert.rejects(auth.signup({ ...valid, email: "nope" }), { status: 400 });
  await assert.rejects(auth.signup({ ...valid, password: "short" }), { status: 400 });
  await assert.rejects(auth.signup({ ...valid, photo: "http://evil/x.png" }), { status: 400 });
  await assert.rejects(auth.signup({ ...valid, photo: "data:text/html;base64,AAAA" }), { status: 400 });
});

test("login works with correct credentials and rejects wrong ones with one generic message", async () => {
  const { auth } = setup();
  await auth.signup(valid);
  const ok = await auth.login({ email: "asha@example.com", password: valid.password });
  assert.equal(ok.user.name, "Asha Rao");
  const wrongPw = await auth.login({ email: valid.email, password: "wrongpass1" }).catch((e) => e);
  const noUser = await auth.login({ email: "who@x.com", password: "wrongpass1" }).catch((e) => e);
  assert.equal(wrongPw.status, 401);
  assert.equal(wrongPw.message, noUser.message); // doesn't reveal which emails exist
});

test("a token authenticates until logout, then stops working", async () => {
  const { auth } = setup();
  const { token } = await auth.signup(valid);
  assert.equal(auth.authenticate(token).email, "asha@example.com");
  auth.logout(token);
  assert.equal(auth.authenticate(token), null);
});

test("unknown, empty and expired tokens are rejected", async () => {
  const { store, auth } = setup();
  const { token } = await auth.signup(valid);
  assert.equal(auth.authenticate("garbage"), null);
  assert.equal(auth.authenticate(""), null);
  store.state.sessions[0].expiresAt = Date.now() - 1;
  assert.equal(auth.authenticate(token), null);
});

test("raw session tokens are not stored", async () => {
  const { store, auth } = setup();
  const { token } = await auth.signup(valid);
  assert.ok(!JSON.stringify(store.state.sessions).includes(token));
});
