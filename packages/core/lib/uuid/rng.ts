import { randomFillSync } from "crypto";

// RNG values for use in UUID generation. This *must* use a high-quality source
// of entropy. Prefer Web Crypto; fall back to Node's crypto module for Node < 19
// where `globalThis.crypto` is unavailable (bare `crypto` throws in ESM).
const rnds8 = new Uint8Array(16);

export default function rng() {
  if (globalThis.crypto?.getRandomValues) {
    return globalThis.crypto.getRandomValues(rnds8);
  }

  randomFillSync(rnds8);
  return rnds8;
}
