// The GPU stage as a contract: which keys it declares with which defaults
// (the bag bridge relies on them), that the GLSL is formatted from the
// model's constants, that the inline reads the host's prepass result sampler
// by the host's own name and only from the block, and the per-draw
// texture-fetch budgets on the real GLSL — the class of cost the CPU
// reference never sees.

import { describe, expect, it } from "vitest";
import { LATTICE_GLSL, LUT_GLSL, glslLiteral, inlineGlsl } from "../src/glsl";
import { CHANNELS, type Channel, type CurveNode } from "../src/curve";
import { DEFAULT_PARAMS } from "../src/model";
import { CHUNKS, KEY, STAGE_ID, curveKeys, deriveAll, stagePrefix4 } from "../src/params";
import { REFERENCE_SATURATION, RINGS, type Ring } from "../src/rings";
import {
  ANCHOR_TEXELS,
  MARKER,
  allStages,
  anchorsPass,
  latticePass,
  resultSampler,
  ringsStage,
  uniformVectors,
} from "../src/stage";
import { CAT16_D65_TO_D50, HLG, L_WHITE } from "../src/ucs";
import { fetchBudget, inlineFetches } from "./support/fetch-budget";
import { atVersion } from "./support/process-version";

const unqualified = (k: string) => k.slice(STAGE_ID.length + 1);

describe("glslLiteral", () => {
  it("always carries a decimal point, exponents included", () => {
    expect(glslLiteral(0.5)).toBe("0.5000000000");
    expect(glslLiteral(64)).toBe("64.00000000");
    expect(glslLiteral(1.17549435e-38)).toMatch(/^1\.17549435\d*e-38$/);
    expect(glslLiteral(-0.98)).toBe("-0.9800000000");
  });
});

describe("ringsStage", () => {
  const stage = ringsStage();
  const anchors = anchorsPass();
  const lattice = latticePass();

  it("is dormant while the gate is off", () => {
    expect(stage.dormantWhen).toEqual({ on: 0 });
    expect((stage.uniforms ?? []).some((u) => u.key === "on" && u.default === 0)).toBe(true);
  });

  it("runs again inside masks", () => {
    expect(stage.mask).toEqual({ maskable: true });
  });

  it("is one scene-linear stage after the sibling colour ports, in presets", () => {
    expect(stage.id).toBe(STAGE_ID);
    expect(stage.name).toBe("Colour Equalizer");
    expect(stage.phase).toBe("scene-linear");
    expect(stage.priority).toBe(85);
    expect(stage.presetScope).toBe("global");
    expect(allStages().map((s) => s.id)).toEqual([STAGE_ID]);
    expect(stage.passes?.length).toBe(2);
    expect(stage.passes?.[0].iterations ?? 1).toBe(1);
    expect(stage.passes?.[1].iterations ?? 1).toBe(1);
  });

  it("hands presets every key it writes: the stage's uniforms plus the pass keys as data keys", () => {
    // Core's preset list reads the stage's own uniforms and its dataKeys, not
    // the passes' uniforms.
    const qualify = (k: string) => (k.startsWith(`${STAGE_ID}.`) ? k : `${STAGE_ID}.${k}`);
    const carried = new Set([...(stage.uniforms ?? []).map((u) => qualify(u.key)), ...(stage.dataKeys ?? []).map((k) => qualify(typeof k === "string" ? k : k.key))]);
    for (const key of Object.keys(deriveAll(DEFAULT_PARAMS))) expect(carried, key).toContain(key);
  });

  it("declares the curve chunks and counts on the anchors pass, the radii on the lattice pass, the rest inline", () => {
    const anchorKeys = (anchors.uniforms ?? []).map((u) => u.key);
    expect(anchorKeys).toEqual(curveKeys().map(unqualified));
    const byKey = Object.fromEntries((anchors.uniforms ?? []).map((u) => [u.key, u]));
    expect(byKey.shadowsHue0.glslType).toBe("vec4");
    expect(byKey.shadowsHue0.default).toEqual([0, 0.5, 0.125, 0.5]);
    expect(byKey.shadowsHue4.default).toEqual([0, 0, 0, 0]);
    expect(byKey.shadowsHueCount.glslType).toBe("int");
    expect(byKey.shadowsHueCount.default).toBe(8);
    expect((lattice.uniforms ?? []).map((u) => [u.key, u.default])).toEqual([
      ["sigmaL", 50],
      ["sigmaRho", 1],
      ["sigmaTheta", 0.4],
      ["neutralProtection", 0.05],
    ]);
    expect(stage.uniforms.find((u) => u.key === "interpolation")?.display).toEqual({ options: ["Tetrahedral", "Trilinear", "Pyramid"] });
    expect(stage.uniforms.filter((u) => u.computed).map((u) => u.key)).toEqual(["on"]);
    expect(stage.uniforms.map((u) => [u.key, u.glslType, u.default])).toEqual([
      ["whiteLevel", "float", 1],
      ["interpolation", "int", 0],
      ["on", "float", 0],
    ]);
    const all = [...anchorKeys, ...(lattice.uniforms ?? []).map((u) => u.key), ...stage.uniforms.map((u) => u.key)];
    expect(new Set(all).size).toBe(all.length);
    expect(all.length).toBe(9 * (CHUNKS + 1) + 7);
    expect(Object.values(KEY).map(unqualified)).toEqual(["whiteLevel", "sigmaL", "sigmaRho", "sigmaTheta", "neutralProtection", "interpolation", "on"]);
  });

  it("fits the anchors pass in the guaranteed uniform budget", () => {
    expect(uniformVectors(anchors)).toBe(99);
    expect(uniformVectors(anchors)).toBeLessThanOrEqual(120);
  });

  it("formats the GLSL from the model's constants", () => {
    const glsl = [anchors.helpers, anchors.glsl, lattice.helpers, lattice.glsl, stage.helpers, stage.glsl].join("\n");
    expect(glsl).toContain(glslLiteral(L_WHITE));
    expect(glsl).toContain(glslLiteral(REFERENCE_SATURATION.midtones));
    expect(glsl).toContain(glslLiteral(HLG.a));
    expect(glsl).toContain(glslLiteral(CAT16_D65_TO_D50[8]));
    expect(glsl).toContain(glslLiteral(20));
  });

  it("names the host's prepass result sampler in the block only, as a parameter to the helpers", () => {
    const sampler = resultSampler(STAGE_ID);
    expect(sampler).toBe(`u_${stagePrefix4(STAGE_ID)}_stageResult`);
    expect(sampler).toMatch(/^u_[0-9a-z]{4}_stageResult$/);
    expect(stage.glsl).toContain(sampler);
    expect(stage.helpers ?? "").not.toContain("stageResult");
    expect(stage.helpers ?? "").toMatch(/sampler2D\s+\w+/);
    expect(stage.glsl).toMatch(/if \(on > 0\.5\)/);
    expect(stage.glsl).toContain("textureSize(");
  });

  it("marks the table and writes anchors in two texels each", () => {
    expect(ANCHOR_TEXELS).toBe(384);
    expect(MARKER).toEqual([-1, 0.5, -1]);
    expect(anchors.glsl).toContain("384");
    expect(lattice.glsl).toContain(`vec3(${glslLiteral(-1)}, ${glslLiteral(0.5)}, ${glslLiteral(-1)})`);
  });

  // Version 1 edits keep the look they were made with: HLG floors a channel's
  // part below black, and nothing adds it back.
  it("adds the part below black back from version 2 only", () => {
    const sampler = resultSampler(STAGE_ID);
    const v1 = atVersion(stage.glsl, 1);
    expect(v1).toContain("vec3 e = ceHlgOetf(toRec2020 * (lin / white));");
    expect(v1).toContain(`lin = white * (toSrgb * ceHlgEotf(n + ceInterp(${sampler}, sz.x, level, n, interpolation) + (e - n)));`);
    expect(v1).not.toContain("min(E, 0.0)");
    const v2 = atVersion(stage.glsl, 2);
    expect(v2).toContain(`lin = white * (toSrgb * (ceHlgEotf(n + ceInterp(${sampler}, sz.x, level, n, interpolation) + (e - n)) + min(E, 0.0)));`);
    expect(atVersion(stage.glsl, 3)).toBe(v2);
  });

  it("stays within the per-draw texture-fetch budgets", () => {
    expect(fetchBudget(anchors.glsl, anchors.helpers ?? "")).toBe(1);
    const perLattice = fetchBudget(lattice.glsl, lattice.helpers ?? "");
    expect(perLattice).toBeLessThanOrEqual(385);
    expect(perLattice).toBeGreaterThan(192);
    expect(inlineFetches(stage.glsl, stage.helpers ?? "")).toBeLessThanOrEqual(20);
  });
});

// Mesa radeonsi runs mediump as 16-bit (ints wrap past 32767), and the host
// declares only `precision highp float`, so every index into the table (up to
// 64³ texels) and every frame texel count must be spelled highp.
const mediumpInts = (src: string): string[] =>
  [...src.matchAll(/(?<!highp )\b(?:int|ivec[234])\s+(\w+)/g)].map((m) => m[1]);

describe("integer precision", () => {
  it("keeps every table index highp in the shared lookup helpers", () => {
    expect(mediumpInts(LUT_GLSL)).toEqual(["k", "mode"]);
  });

  it("keeps the lattice pass's texel and level maths highp", () => {
    expect(mediumpInts(LATTICE_GLSL)).toEqual(["a", "t0", "t1", "s"]);
  });

  it("keeps the inline's level and texture size highp", () => {
    expect(mediumpInts(inlineGlsl("sampler"))).toEqual([]);
  });

  it("raises the anchors pass's default int precision", () => {
    expect(anchorsPass().helpers?.startsWith("precision highp int;")).toBe(true);
  });
});

describe("the gate for a photo that was never opened in Develop", () => {
  const input = (paramBag: Record<string, unknown>) => ({
    photo: { id: "p" } as never,
    paramBag,
    sourceSize: { width: 6000, height: 4000 },
    readSourceSample: async () => null,
  });

  it("is worked out from the stored curves, not the stored gate", async () => {
    const { [KEY.on]: stored, ...userKeys } = deriveAll(DEFAULT_PARAMS);
    expect(stored).toBe(0);
    expect(await ringsStage().computeUniforms?.(input(userKeys))).toEqual({ on: 0 });
    expect(await ringsStage().computeUniforms?.(input({}))).toEqual({ on: 0 });
  });

  it("turns on for curves that change the colours", async () => {
    const curves = structuredClone(DEFAULT_PARAMS.curves) as Record<Ring, Record<Channel, CurveNode[]>>;
    const [ring] = RINGS;
    const [channel] = CHANNELS;
    curves[ring][channel] = curves[ring][channel].map((n) => ({ ...n, y: n.y + 0.3 }));
    const params = { ...DEFAULT_PARAMS, curves };
    expect(deriveAll(params)[KEY.on]).toBe(1);
    expect(await ringsStage().computeUniforms?.(input({ ...deriveAll(params), [KEY.on]: 0 }))).toEqual({ on: 1 });
  });
});
