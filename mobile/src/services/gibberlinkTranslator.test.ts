import { describe, expect, it } from "vitest";

import { getLiveGibberlinkSamples, translateGibberlink } from "./gibberlinkTranslator";

describe("translateGibberlink", () => {
  it("returns empty translation for blank input", () => {
    const result = translateGibberlink("   ");

    expect(result.english).toBe("");
    expect(result.confidence).toBe(0);
    expect(result.tokens).toEqual([]);
  });

  it("uses phrase dictionary for known phrase", () => {
    const result = translateGibberlink("blip blop zazz");

    expect(result.english).toBe("hello world team");
    expect(result.confidence).toBe(100);
  });

  it("translates tokens and marks unknown words", () => {
    const result = translateGibberlink("snorf unknown blim!");

    expect(result.english).toBe("please [unknown] update!");
    expect(result.confidence).toBe(67);
  });
});

describe("getLiveGibberlinkSamples", () => {
  it("returns a non-empty copy of sample phrases", () => {
    const samples = getLiveGibberlinkSamples();

    expect(samples.length).toBeGreaterThan(0);
    const first = samples[0];
    samples[0] = "changed";
    expect(getLiveGibberlinkSamples()[0]).toBe(first);
  });
});
