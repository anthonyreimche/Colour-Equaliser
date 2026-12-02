// What the README promises about the graph's gestures, held to what core's
// node-curve editor does: a Ctrl+click picks the node within its 10 px hover
// radius rather than adding one, which at the default dock's plot (about 235 px
// wide) is about 0.045 of the hue axis.

import { describe, expect, it } from "vitest";
import text from "../README.md?raw";

const readme = text.replace(/\s+/g, " ");

describe("README", () => {
  it("states the Ctrl+click reach as core's 10 px node radius, about 0.045 of the axis at the default width", () => {
    expect(readme).toMatch(/Ctrl\+click within 10 pixels of a node selects that node instead/);
    expect(readme).toMatch(/about 0\.045 of the axis at the default panel width/);
    expect(readme).not.toMatch(/0\.03 of the axis/);
  });
});
