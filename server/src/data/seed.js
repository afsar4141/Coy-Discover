/**
 * Builds the initial database state: 30 mock profiles, plus a server-only list
 * of profiles who have already liked the logged-in user (`incomingLikes`).
 * That list is never exposed by any API, only used to detect mutual likes.
 */
const NAMES = [
  "Aarav", "Priya", "Rohan", "Ananya", "Kabir", "Meera", "Vivaan", "Isha", "Arjun", "Diya",
  "Neil", "Sara", "Rahul", "Tara", "Dev", "Kiara", "Yash", "Riya", "Aditya", "Naina",
  "Sameer", "Pooja", "Karan", "Zoya", "Manav", "Sneha", "Ishaan", "Aisha", "Veer", "Anjali",
];
const FEMALE = new Set([
  "Priya", "Ananya", "Meera", "Isha", "Diya", "Sara", "Tara", "Kiara",
  "Riya", "Naina", "Pooja", "Zoya", "Sneha", "Aisha", "Anjali",
]);
const PLACES = [
  "Delhi", "Mumbai", "Bengaluru", "Pune", "Lucknow", "Hyderabad",
  "IIT Bombay", "DU North Campus", "BITS Pilani", "Christ University",
];
const INTERESTS = [
  "Music", "Hiking", "Photography", "Cricket", "Design", "Chess", "Cooking",
  "Travel", "Gaming", "Movies", "Fitness", "Reading", "Coding", "Dance",
];
const BIOS = [
  "Chai over coffee, always.",
  "Looking for someone to explore new cafes with.",
  "Weekend trekker, weekday overthinker.",
  "I make a mean playlist.",
  "Part-time foodie, full-time dreamer.",
  "Will beat you at Mario Kart.",
];

const pickInterests = (i) =>
  [0, 3, 7].map((step) => INTERESTS[(i * 2 + step) % INTERESTS.length]);

function createSeedState() {
  const counters = { men: 10, women: 10 };
  const profiles = NAMES.map((name, i) => {
    const group = FEMALE.has(name) ? "women" : "men";
    const photo = `https://randomuser.me/api/portraits/${group}/${counters[group]++}.jpg`;
    return {
    id: `p${String(i + 1).padStart(2, "0")}`,
    name,
    age: 19 + (i % 10),
    photo,
    bio: BIOS[i % BIOS.length],
    location: PLACES[i % PLACES.length],
    interests: pickInterests(i),
    };
  });

  // Every 3rd profile already liked the user, spread through the deck
  // so a demo reaches a match within a few swipes.
  const incomingLikes = profiles.filter((_, i) => i % 3 === 1).map((p) => p.id);

  return { profiles, incomingLikes, swipes: [], matches: [], users: [], sessions: [] };
}

module.exports = { createSeedState };
