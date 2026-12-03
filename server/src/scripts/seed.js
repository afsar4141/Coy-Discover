// Resets the database to a fresh seeded state: `npm run seed`
const config = require("../config");
const JsonFileStore = require("../store/JsonFileStore");
const { createSeedState } = require("../data/seed");

new JsonFileStore(config.dataFile, createSeedState).reset();
console.log(`Database reset: ${config.dataFile}`);
