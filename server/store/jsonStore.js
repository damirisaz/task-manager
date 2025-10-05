const fs = require('fs');
const path = require('path');

// Simple JSON file-backed store with in-memory cache and atomic writes
class JsonStore {
  constructor(filename) {
    this.filepath = path.join(__dirname, filename);
    this.data = null;
    this._ensureFile();
    this._load();
  }

  _ensureFile() {
    if (!fs.existsSync(this.filepath)) {
      fs.writeFileSync(this.filepath, JSON.stringify({ items: [], meta: { lastId: 0 } }, null, 2), 'utf8');
    }
  }

  _load() {
    try {
      const raw = fs.readFileSync(this.filepath, 'utf8');
      this.data = JSON.parse(raw);
      if (!this.data || typeof this.data !== 'object') {
        this.data = { items: [], meta: { lastId: 0 } };
      }
      if (!Array.isArray(this.data.items)) this.data.items = [];
      if (!this.data.meta) this.data.meta = { lastId: 0 };
    } catch (e) {
      this.data = { items: [], meta: { lastId: 0 } };
    }
  }

  _persist() {
    const tmpPath = `${this.filepath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(this.data, null, 2), 'utf8');
    fs.renameSync(tmpPath, this.filepath);
  }

  getAll() {
    return this.data.items;
  }

  findById(id) {
    return this.data.items.find(item => item._id === id);
  }

  findOne(predicate) {
    return this.data.items.find(predicate) || null;
  }

  query(predicate) {
    return this.data.items.filter(predicate);
  }

  insert(doc) {
    this.data.meta.lastId += 1;
    const assigned = { ...doc, _id: String(this.data.meta.lastId), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    this.data.items.push(assigned);
    this._persist();
    return assigned;
  }

  update(id, updates) {
    const idx = this.data.items.findIndex(item => item._id === id);
    if (idx === -1) return null;
    const updated = { ...this.data.items[idx], ...updates, updatedAt: new Date().toISOString() };
    this.data.items[idx] = updated;
    this._persist();
    return updated;
  }

  delete(id) {
    const idx = this.data.items.findIndex(item => item._id === id);
    if (idx === -1) return null;
    const [removed] = this.data.items.splice(idx, 1);
    this._persist();
    return removed;
  }
}

module.exports = { JsonStore };


