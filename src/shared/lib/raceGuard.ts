export class RequestRaceGuard<K extends string = string> {
  private controllers = new Map<K, AbortController>();
  private seq = new Map<K, number>();
  next(key: K) {
    const prev = this.controllers.get(key); if (prev) prev.abort();
    const controller = new AbortController(); this.controllers.set(key, controller);
    const id = (this.seq.get(key) ?? 0) + 1; this.seq.set(key, id); return { controller, id };
  }
  isLatest(key: K, id: number) { return this.seq.get(key) === id; }
  complete(key: K, id: number) { if (this.seq.get(key) === id) this.controllers.delete(key); }
  cancelAll() { this.controllers.forEach(c => c.abort()); this.controllers.clear(); }
}
