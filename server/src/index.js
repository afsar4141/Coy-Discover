const config = require("./config");
const createApp = require("./app");
const JsonFileStore = require("./store/JsonFileStore");
const { createSeedState } = require("./data/seed");

const store = new JsonFileStore(config.dataFile, createSeedState);
createApp({ store, config }).listen(config.port, () => {
  console.log(`Coy Discover API listening on http://localhost:${config.port}`);
});
