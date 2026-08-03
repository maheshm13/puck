/**
 * Minimal DOM / fetch globals for Node 14 SSR / Next page-data collection.
 * Loaded via dist/node-entry.* BEFORE any other SDK / dnd-kit imports.
 */
const g = globalThis as typeof globalThis & {
  AbortController?: typeof AbortController;
  Event?: typeof Event;
  CustomEvent?: typeof CustomEvent;
  PointerEvent?: typeof PointerEvent;
};

if (typeof g.AbortController === "undefined") {
  class AbortControllerPolyfill {
    signal: {
      aborted: boolean;
      reason: unknown;
      onabort: null;
      throwIfAborted: () => void;
      addEventListener: () => void;
      removeEventListener: () => void;
      dispatchEvent: () => boolean;
    };

    constructor() {
      this.signal = {
        aborted: false,
        reason: undefined,
        onabort: null,
        throwIfAborted() {
          if (this.aborted) {
            throw this.reason || new Error("Aborted");
          }
        },
        addEventListener() {},
        removeEventListener() {},
        dispatchEvent() {
          return false;
        },
      };
    }

    abort(reason?: unknown) {
      if (this.signal.aborted) return;
      this.signal.aborted = true;
      this.signal.reason = reason;
    }
  }

  g.AbortController = AbortControllerPolyfill as unknown as typeof AbortController;
}

if (typeof g.Event === "undefined") {
  class EventPolyfill {
    type: string;
    bubbles: boolean;
    cancelable: boolean;
    defaultPrevented: boolean;
    target: EventTarget | null;
    currentTarget: EventTarget | null;

    constructor(type = "", eventInitDict: EventInit = {}) {
      this.type = type;
      this.bubbles = Boolean(eventInitDict.bubbles);
      this.cancelable = Boolean(eventInitDict.cancelable);
      this.defaultPrevented = false;
      this.target = null;
      this.currentTarget = null;
    }

    preventDefault() {
      this.defaultPrevented = true;
    }

    stopPropagation() {}

    stopImmediatePropagation() {}
  }

  g.Event = EventPolyfill as unknown as typeof Event;
}

if (typeof g.CustomEvent === "undefined") {
  class CustomEventPolyfill extends (g.Event as typeof Event) {
    detail: unknown;

    constructor(type = "", eventInitDict: CustomEventInit = {}) {
      super(type, eventInitDict);
      this.detail = eventInitDict.detail;
    }
  }

  g.CustomEvent = CustomEventPolyfill as unknown as typeof CustomEvent;
}

if (typeof g.PointerEvent === "undefined") {
  // Enough for `class extends PointerEvent` / BubbledPointerEvent during SSR.
  g.PointerEvent = g.Event as unknown as typeof PointerEvent;
}
