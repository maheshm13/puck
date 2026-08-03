/**
 * Writes thin entry wrappers so Node 14 DOM globals are polyfilled before
 * @dnd-kit / SDK code is imported. Required for ESM because static imports
 * are hoisted — polyfill code inside the main bundle is too late.
 */
import { writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");

const polyfillBody = `var g = globalThis;
if (typeof g.AbortController === "undefined") {
  class AbortControllerPolyfill {
    constructor() {
      this.signal = {
        aborted: false,
        reason: void 0,
        onabort: null,
        throwIfAborted() {
          if (this.aborted) throw this.reason || new Error("Aborted");
        },
        addEventListener() {},
        removeEventListener() {},
        dispatchEvent() { return false; },
      };
    }
    abort(reason) {
      if (this.signal.aborted) return;
      this.signal.aborted = true;
      this.signal.reason = reason;
    }
  }
  g.AbortController = AbortControllerPolyfill;
}
if (typeof g.Event === "undefined") {
  class EventPolyfill {
    constructor(type, eventInitDict) {
      if (eventInitDict === void 0) eventInitDict = {};
      this.type = type || "";
      this.bubbles = Boolean(eventInitDict.bubbles);
      this.cancelable = Boolean(eventInitDict.cancelable);
      this.defaultPrevented = false;
      this.target = null;
      this.currentTarget = null;
    }
    preventDefault() { this.defaultPrevented = true; }
    stopPropagation() {}
    stopImmediatePropagation() {}
  }
  g.Event = EventPolyfill;
}
if (typeof g.CustomEvent === "undefined") {
  class CustomEventPolyfill extends g.Event {
    constructor(type, eventInitDict) {
      if (eventInitDict === void 0) eventInitDict = {};
      super(type, eventInitDict);
      this.detail = eventInitDict.detail;
    }
  }
  g.CustomEvent = CustomEventPolyfill;
}
if (typeof g.PointerEvent === "undefined") {
  g.PointerEvent = g.Event;
}
`;

writeFileSync(
  join(dist, "abort-controller-polyfill.js"),
  `"use strict";\n${polyfillBody}`
);

writeFileSync(join(dist, "abort-controller-polyfill.mjs"), polyfillBody);

writeFileSync(
  join(dist, "node-entry.js"),
  `"use strict";
require("./abort-controller-polyfill.js");
module.exports = require("./index.js");
`
);

writeFileSync(
  join(dist, "node-entry.mjs"),
  `import "./abort-controller-polyfill.mjs";
export * from "./index.mjs";
`
);

console.log("Wrote Node 14 SSR polyfill entry wrappers to dist/");
