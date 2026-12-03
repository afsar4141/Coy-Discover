const fs = require("fs");
const path = require("path");

/**
 * Tiny persistence layer. Exposes `state` (plain object) and `save()`.
 * Writes are atomic (temp file + rename) so a crash can't corrupt the DB.
 * The service layer only depends on { state, save }, so swapping this for
 * SQLite/Postgres later means replacing this file only.
 */
class JsonFileStore {
  constructor(file, createSeedState) {
    this.file = file;
    this.createSeedState = createSeedState;
    this.state = this._load();
  }

  _load() {
    if (fs.existsSync(this.file)) {
      // Defaults let databases created before auth existed keep working.
      return { users: [], sessions: [], ...JSON.parse(fs.readFileSync(this.file, "utf8")) };
    }
    this.state = this.createSeedState();
    this.save();
    return this.state;
  }

  save() {
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.state, null, 2));
    fs.renameSync(tmp, this.file);
  }

  reset() {
    this.state = this.createSeedState();
    this.save();
  }
}

module.exports = JsonFileStore;
