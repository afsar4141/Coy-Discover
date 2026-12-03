/** Same interface as JsonFileStore, without touching disk (used by tests). */
class MemoryStore {
  constructor(createSeedState) {
    this.state = createSeedState();
  }
  save() {}
}
module.exports = MemoryStore;
