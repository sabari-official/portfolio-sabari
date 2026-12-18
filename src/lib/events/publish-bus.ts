import { EventEmitter } from "node:events";

declare global {
  var __sabariPublishBus: EventEmitter | undefined;
}

export function getPublishBus(): EventEmitter {
  if (!globalThis.__sabariPublishBus) {
    const bus = new EventEmitter();
    bus.setMaxListeners(100);
    globalThis.__sabariPublishBus = bus;
  }
  return globalThis.__sabariPublishBus;
}

export function emitPortfolioPublished(): void {
  getPublishBus().emit("published", { ts: Date.now() });
}
