// The panel and its graph, rendered without React or a DOM (support/render),
// editing the photo's bag in the dock and a mask's in the Masking panel's
// Adjust tab. In a mask everything that reads the photo — the picker and its
// reading, Adjust on image, the frame sampler behind them, and the marks they
// leave on the graph — belongs to the photo's own equaliser and is left out.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  curveXToHue,
  defaultCurve,
  MAX_NODE_X,
  MAX_NODES,
  MIN_NODES,
  MIN_X_DISTANCE,
  samplePeriodic,
  type Channel,
  type CurveNode,
} from "../src/curve";
import { FitTabs } from "../src/FitTabs";
import { EqualiserGraph } from "../src/Graph";
import { backgroundSaturation, PLOT_ASPECT } from "../src/graph-model";
import { DEFAULT_PARAMS, type Params } from "../src/model";
import { EqualiserTool } from "../src/Overlay";
import { EqualiserPanel } from "../src/Panel";
import { deriveAll, KEY, readParams } from "../src/params";
import { RING_BRIGHTNESS, type Ring } from "../src/rings";
import { initRuntime } from "../src/runtime";
import type { DevelopParams, DevelopState, NodeCurveEditorProps, NodeCurvePlot, ParamScope, SafelightAPI } from "../src/safelight";
import { initStore, store } from "../src/store";
import { hsbToDisplaySrgb } from "../src/ucs";
import { gradients } from "./support/gradients";
import { fakeStore, histogram } from "./support/fake-store";
import { fakeI18n } from "./support/i18n";
import { fakeCanvas, findAll, renderer, stubDom, textOf, type Call, type Element, type Mounted } from "./support/render";

const Slider = () => null;
const Panel = () => null;
const Button = () => null;
const Select = () => null;
const Field = () => null;
const Section = () => null;
const SegmentedControl = () => null;
const Row = () => null;
const Stack = () => null;
const PickerButton = () => null;
const NodeCurveEditor = () => null;

/** The API over a photo bag, inside a mask holding `maskBag` when one is given. */
function rig(photoBag: Record<string, unknown> = {}, maskBag?: Record<string, unknown>) {
  const held = { pickDrag: false, canvasTool: false };
  const prewarms: number[] = [];
  const commits: string[] = [];
  const details: (string | undefined)[] = [];
  const captures: DevelopParams[] = [];
  const renders: Record<string, unknown>[] = [];
  const view = { rect: { x: 0, y: 0, w: 600, h: 400 } as { x: number; y: number; w: number; h: number } | null, nonce: 1 };
  const settings = new Map<string, unknown>();
  const frame = { point: (_el: Element, x: number, y: number) => ({ x, y }) };
  const develop = fakeStore<DevelopState>({
    photoId: "p1",
    params: {} as DevelopParams,
    previewParams: null,
    paramBag: photoBag,
    histogram: null,
    setDynParams: (patch) => develop.setState((s) => ({ paramBag: { ...s.paramBag, ...patch } })),
    commitEdit: async (label, options) => {
      commits.push(label);
      details.push(options?.detail);
    },
  } as Partial<DevelopState> as DevelopState);
  const mask = fakeStore({ bag: maskBag ?? {} });
  const theme = fakeStore({ activeId: "safelight-neutral" });
  const photoScope: ParamScope = {
    maskId: null,
    getParam: (key) => develop.getState().paramBag[key],
    getParams: () => develop.getState().paramBag,
    setParams: (patch) => develop.getState().setDynParams(patch),
    commit: (label, options) => void develop.getState().commitEdit(label, options),
  };
  const maskScope: ParamScope = {
    maskId: "mask-1",
    getParam: (key) => mask.getState().bag[key],
    getParams: () => mask.getState().bag,
    setParams: (patch) => mask.setState((s) => ({ bag: { ...s.bag, ...patch } })),
    commit: (label) => void commits.push(`mask: ${label}`),
  };
  const { react, mount } = renderer();
  initRuntime({
    react,
    settings: {
      get: <T,>(key: string, fallback: T) => (settings.has(key) ? (settings.get(key) as T) : fallback),
      set: (key: string, value: unknown) => void settings.set(key, value),
      onChange: () => () => undefined,
    },
    i18n: fakeI18n().i18n,
    components: { Slider, Panel, NodeCurveEditor },
    ui: {
      Button,
      PickerButton,
      Field,
      Section,
      Select,
      SegmentedControl,
      Row,
      Stack,
      gradients,
      tokens: { surface0: "rgb(30, 30, 30)", textMuted: "muted-token", textSecondary: "secondary-token", textXs: "xs-token" },
    },
    stores: { create: fakeStore, useDevelopStore: develop, useThemeStore: theme },
    cursors: { resolve: (token: string) => `themed-${token}` },
    develop: {
      captureFrame: (params: DevelopParams, options?: { paramBag?: Record<string, unknown> }) => {
        if (options?.paramBag) renders.push(options.paramBag);
        else captures.push(params);
        return new Promise<ImageBitmap>(() => undefined);
      },
      useDevelopOverlay: () => view,
      framePoint: (el: Element, x: number, y: number) => frame.point(el, x, y),
      useParamScope: () => (maskBag === undefined ? photoScope : maskScope),
      usePickDragHeld: () => held.pickDrag,
      useCanvasToolHeld: () => held.canvasTool,
      prewarmStages: () => void prewarms.push(1),
    },
  } as unknown as SafelightAPI);
  initStore();
  return { develop, mask, theme, commits, details, captures, renders, settings, held, view, frame, mount, prewarms };
}

const withCurve = (ring: Ring, channel: Channel, nodes: readonly CurveNode[], p: Params = DEFAULT_PARAMS): Params => ({
  ...p,
  curves: { ...p.curves, [ring]: { ...p.curves[ring], [channel]: nodes } },
});
const raised = (y: number) => defaultCurve().map((n, k) => (k === 2 ? { ...n, y } : n));

const buttons = (m: Mounted) =>
  findAll(m.tree, (e) => e.type === Button || e.type === PickerButton).map((e) =>
    e.type === PickerButton ? "Picker" : textOf(e).trim(),
  );

let mounted: Mounted | null = null;
const keep = (m: Mounted) => (mounted = m);

beforeEach(() => stubDom());

afterEach(() => {
  mounted?.unmount();
  mounted = null;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("EqualiserPanel in the dock", () => {
  it("offers the picker and Adjust on image, and samples nothing while neither is on", () => {
    vi.useFakeTimers();
    const r = rig();
    const m = keep(r.mount(EqualiserPanel, {}));
    expect(buttons(m)).toEqual(["Picker", "Adjust on image"]);
    expect(textOf(m.tree)).toContain("No sample");
    vi.runOnlyPendingTimers();
    expect(r.captures).toEqual([]);
    expect(r.renders).toEqual([]);
  });

  it("samples the view while Adjust on image is on, the input with the stage bypassed, and stops with it", () => {
    vi.useFakeTimers();
    const r = rig();
    store().getState().setMode("adjust");
    const m = r.mount(EqualiserTool, { rect: { x: -300, y: -200, w: 1200, h: 800 } });
    vi.runOnlyPendingTimers();
    expect(r.captures.length).toBe(1);
    expect(r.renders).toEqual([{ [KEY.on]: 0 }]);
    expect(store().getState().view?.rect).toEqual(r.view.rect);
    m.unmount();
    expect(store().getState().samples).toEqual({ input: null, output: null, view: null });
    r.develop.setState({ histogram: histogram() });
    vi.runOnlyPendingTimers();
    expect(r.captures.length).toBe(1);
  });

  it("explains the graph and Adjust on image in tooltips, with no hint text of its own", () => {
    const r = rig();
    const m = keep(r.mount(EqualiserPanel, {}));
    expect(findAll(m.tree, (e) => e.type === "p")).toEqual([]);
    expect(findAll(m.tree, (e) => e.type === EqualiserGraph)).toHaveLength(1);
    const adjust = findAll(m.tree, (e) => e.type === Button && textOf(e) === "Adjust on image")[0];
    expect(adjust.props.title).toMatch(/Shift.*Alt/);
  });

  it("sets its sample label in the ui tokens' colour and size, so Larger text reaches it", () => {
    const r = rig();
    const m = keep(r.mount(EqualiserPanel, {}));
    const spans = findAll(m.tree, (e) => e.type === "span").map((e) => e.props.style as { color?: string; fontSize?: unknown });
    expect(spans.map((s) => [s.color, s.fontSize])).toEqual([["muted-token", "xs-token"]]);
  });

  it("keeps Picker and Adjust on image one line each in a row of their own, the reading on its own line below", () => {
    const r = rig();
    store().getState().setPicker({ hue: 1, brightness: 0.55 });
    const m = keep(r.mount(EqualiserPanel, {}));
    const holdsButton = (e: Element) => e.children.some((c) => (c as Element | null)?.type === PickerButton);
    const rows = findAll(m.tree, (e) => e.type === Row && holdsButton(e));
    expect(rows).toHaveLength(1);
    const kids = rows[0].children.filter((c): c is Element => c != null);
    expect(kids.map((k) => k.type)).toEqual([PickerButton, Button]);
    expect((kids[1].props.style as { whiteSpace?: string }).whiteSpace).toBe("nowrap");
    expect((kids[1].children[0] as Element).type).toBe(Row);
    const reading = findAll(m.tree, (e) => e.type === "span")[0];
    expect(findAll(rows[0], (e) => e === reading)).toEqual([]);
    const text = textOf(reading).trim();
    expect(text).toMatch(/midtones.*highlights/);
    expect(reading.props.title).toBe(text);
    expect(reading.props.style).toMatchObject({ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" });
  });

  it("gives Adjust on image the content height of core's Picker button's 11px icon, so the two match at any text size", () => {
    const r = rig();
    const m = keep(r.mount(EqualiserPanel, {}));
    const adjust = findAll(m.tree, (e) => e.type === Button)[0].children[0] as Element;
    expect((adjust.props.style as { minHeight?: unknown }).minHeight).toBe(11);
  });

  it("names each ring and channel tab in full, with a short name for a panel too narrow for the full ones", () => {
    const r = rig();
    const m = keep(r.mount(EqualiserPanel, {}));
    expect(findAll(m.tree, (e) => e.type === FitTabs).map((e) => e.props.options)).toEqual([
      [
        { value: "shadows", label: "Shadows", short: "Shadows" },
        { value: "midtones", label: "Midtones", short: "Mids" },
        { value: "highlights", label: "Highlights", short: "Highs" },
      ],
      [
        { value: "saturation", label: "Saturation", short: "Sat" },
        { value: "brightness", label: "Brightness", short: "Bright" },
        { value: "hue", label: "Hue", short: "Hue" },
      ],
    ]);
  });

  it("asks the renderer to build its stage ahead when it shows, so the first edit waits for no build", () => {
    const r = rig();
    keep(r.mount(EqualiserPanel, {}));
    expect(r.prewarms).toHaveLength(1);
  });

  it("labels the interpolation with the kit Field, the Select inside it", () => {
    const r = rig();
    const m = keep(r.mount(EqualiserPanel, {}));
    const field = findAll(m.tree, (e) => e.type === Field);
    expect(field.map((e) => e.props.label)).toEqual(["Interpolation"]);
    expect(findAll(field[0], (e) => e.type === Select).map((e) => e.props.ariaLabel)).toEqual(["Interpolation"]);
  });

  it("shows a slider's value on its step, leaving the bag as it is", () => {
    const bag = { ...deriveAll(DEFAULT_PARAMS), [KEY.whiteLevel]: 1.0937 };
    const r = rig(bag);
    const m = keep(r.mount(EqualiserPanel, {}));
    expect(findAll(m.tree, (e) => e.type === Slider && e.props.label === "White level")[0].props.value).toBe(1.09);
    expect(r.develop.getState().paramBag[KEY.whiteLevel]).toBe(1.0937);
  });

  it("tabs the rings only, and keeps the options in a collapsed Options section below the graph", () => {
    const r = rig();
    const m = keep(r.mount(EqualiserPanel, {}));
    const tabs = findAll(m.tree, (e) => e.type === FitTabs).map((e) =>
      (e.props.options as { value: string }[]).map((o) => o.value),
    );
    expect(tabs).toEqual([
      ["shadows", "midtones", "highlights"],
      ["saturation", "brightness", "hue"],
    ]);
    const order = findAll(m.tree, (e) => e.type === EqualiserGraph || e.type === Panel).map((e) => e.type);
    expect(order).toEqual([EqualiserGraph, Panel]);
    const options = findAll(m.tree, (e) => e.type === Panel)[0];
    expect(options.props).toMatchObject({ title: "Options", defaultOpen: false });
    expect(findAll(options, (e) => e.type === Slider).map((e) => e.props.label)).toEqual([
      "White level",
      "Neutrals",
      "Brightness",
      "Saturation",
      "Hue",
    ]);
    expect(findAll(options, (e) => e.type === Select)).toHaveLength(1);
  });

  it("keeps the option labels short enough for one line, the smoothing radii under a Smoothing section, full names in tooltips", () => {
    const r = rig();
    const m = keep(r.mount(EqualiserPanel, {}));
    const sliders = findAll(m.tree, (e) => e.type === Slider);
    // Core's label column fits about 11 characters under Larger text.
    for (const s of sliders) expect((s.props.label as string).length).toBeLessThanOrEqual(11);
    for (const s of sliders) expect(s.props.title).toEqual(expect.any(String));
    const smoothing = findAll(m.tree, (e) => e.type === Section && e.props.title === "Smoothing");
    expect(smoothing).toHaveLength(1);
    expect(findAll(smoothing[0], (e) => e.type === Slider).map((e) => e.props.label)).toEqual(["Brightness", "Saturation", "Hue"]);
    expect(findAll(smoothing[0], (e) => e.props.role === "group").map((e) => e.props["aria-label"])).toEqual(["Smoothing"]);
  });

  it("names each option's history step in full", () => {
    const r = rig();
    const m = keep(r.mount(EqualiserPanel, {}));
    for (const s of findAll(m.tree, (e) => e.type === Slider)) (s.props.onCommit as () => void)();
    expect(r.commits).toEqual([
      "Colour Equalizer white level",
      "Colour Equalizer neutral protection",
      "Colour Equalizer brightness smoothing",
      "Colour Equalizer saturation smoothing",
      "Colour Equalizer hue smoothing",
    ]);
  });

  it("opens on Shadows when the saved tab is the Options tab of earlier releases", () => {
    const r = rig();
    r.settings.set("ring", "options");
    const m = keep(r.mount(EqualiserPanel, {}));
    expect(findAll(m.tree, (e) => e.type === FitTabs)[0].props.value).toBe("shadows");
    expect(findAll(m.tree, (e) => e.type === EqualiserGraph).map((e) => e.props.ring)).toEqual(["shadows"]);
  });

  it("shows Picker as core's PickerButton, active while picking, its tooltip saying what the pick does", () => {
    const r = rig();
    r.held.pickDrag = true;
    store().getState().setMode("pick");
    const m = keep(r.mount(EqualiserPanel, {}));
    const pick = findAll(m.tree, (e) => e.type === PickerButton)[0];
    expect(pick.props.active).toBe(true);
    expect(pick.props.title).toBe("Mark a colour from the image on the graphs (Esc cancels)");
  });

  it("ends Pick once core lets the pick-drag tool go (Esc, another picker), not while it holds it", () => {
    const r = rig();
    r.held.pickDrag = true;
    store().getState().setMode("pick");
    r.mount(EqualiserPanel, {});
    expect(store().getState().mode).toBe("pick");
    r.held.pickDrag = false;
    r.mount(EqualiserPanel, {});
    expect(store().getState().mode).toBeNull();
  });

  it("ends Adjust on image once core lets the canvas tool go (Esc, another tool)", () => {
    const r = rig();
    r.held.canvasTool = true;
    store().getState().setMode("adjust");
    r.mount(EqualiserPanel, {});
    expect(store().getState().mode).toBe("adjust");
    r.held.canvasTool = false;
    r.mount(EqualiserPanel, {});
    expect(store().getState().mode).toBeNull();
  });

  it("clears the on-image mode when it closes", () => {
    const r = rig();
    const m = r.mount(EqualiserPanel, {});
    store().getState().setMode("adjust");
    m.unmount();
    expect(store().getState().mode).toBeNull();
  });
});

describe("EqualiserPanel in a mask", () => {
  it("leaves out the picker, its reading and Adjust on image, and never samples the photo", () => {
    vi.useFakeTimers();
    const r = rig({}, {});
    const m = keep(r.mount(EqualiserPanel, {}));
    expect(buttons(m)).toEqual([]);
    expect(textOf(m.tree)).not.toContain("No sample");
    expect(textOf(m.tree)).not.toContain("Adjust on image");
    vi.runOnlyPendingTimers();
    expect(r.captures).toEqual([]);
    expect(r.renders).toEqual([]);
  });

  it("leaves building ahead to the photo's own panel", () => {
    const r = rig({}, {});
    keep(r.mount(EqualiserPanel, {}));
    expect(r.prewarms).toEqual([]);
  });

  it("keeps the ring and channel tabs and the graph", () => {
    const r = rig({}, {});
    const m = keep(r.mount(EqualiserPanel, {}));
    expect(findAll(m.tree, (e) => e.type === FitTabs).length).toBe(2);
    expect(findAll(m.tree, (e) => e.type === EqualiserGraph).map((e) => [e.props.ring, e.props.channel])).toEqual([
      ["shadows", "saturation"],
    ]);
  });

  it("leaves the photo's Pick alone though it holds no tool", () => {
    const r = rig({}, {});
    store().getState().setMode("pick");
    r.mount(EqualiserPanel, {});
    expect(store().getState().mode).toBe("pick");
  });

  it("leaves the photo's on-image mode alone when it closes", () => {
    const r = rig({}, {});
    const m = r.mount(EqualiserPanel, {});
    store().getState().setMode("adjust");
    m.unmount();
    expect(store().getState().mode).toBe("adjust");
  });

  it("shows and writes the mask's options, leaving the photo's alone", () => {
    const photo = deriveAll({ ...DEFAULT_PARAMS, whiteLevel: 1.5 });
    const own = { ...DEFAULT_PARAMS, whiteLevel: -1 };
    const r = rig(photo, deriveAll(own));
    const m = keep(r.mount(EqualiserPanel, {}));
    const white = findAll(m.tree, (e) => e.type === Slider && e.props.label === "White level")[0].props as {
      value: number;
      onChange(v: number): void;
      onCommit(): void;
    };
    expect(white.value).toBe(-1);
    white.onChange(2.5);
    white.onCommit();
    expect(r.mask.getState().bag).toEqual(deriveAll({ ...own, whiteLevel: 2.5 }));
    expect(r.develop.getState().paramBag).toEqual(photo);
    expect(r.commits).toEqual(["mask: Mask Colour Equalizer white level"]);
  });

  it("fits the mask card: no padding of its own, the options in a collapsible kit Section rather than a nested panel", () => {
    const r = rig({}, {});
    const m = keep(r.mount(EqualiserPanel, {}));
    expect(findAll(m.tree, (e) => e.type === Panel)).toEqual([]);
    const options = findAll(m.tree, (e) => e.type === Section && e.props.title === "Options");
    expect(options).toHaveLength(1);
    expect(options[0].props).toMatchObject({ collapsible: true, open: false });
    expect(findAll(options[0], (e) => e.type === Slider)).toHaveLength(5);
    for (const e of findAll(m.tree, (e) => e.type === Stack)) expect((e.props.style as { padding?: unknown } | undefined)?.padding).toBeUndefined();
  });

  it("remembers whether the mask's Options are open", () => {
    const r = rig({}, {});
    const m = keep(r.mount(EqualiserPanel, {}));
    const options = findAll(m.tree, (e) => e.type === Section && e.props.title === "Options")[0];
    (options.props.onOpenChange as (open: boolean) => void)(true);
    const again = keep(r.mount(EqualiserPanel, {}));
    expect(findAll(again.tree, (e) => e.type === Section && e.props.title === "Options")[0].props.open).toBe(true);
  });
});

describe("EqualiserGraph", () => {
  type EditorProps = Partial<NodeCurveEditorProps<CurveNode>>;
  const editorOf = (m: Mounted): EditorProps => {
    const found = findAll(m.tree, (e) => e.type === NodeCurveEditor);
    expect(found).toHaveLength(1);
    return found[0].props as EditorProps;
  };
  const plot: NodeCurvePlot = { left: 8, top: 8, width: 200, height: 140, x: (v) => 8 + v * 200, y: (v) => 8 + (1 - v) * 140, decorativeColour: true };
  const painted = (paint: ((ctx: CanvasRenderingContext2D, plot: NodeCurvePlot) => void) | undefined, decorativeColour = true) => {
    const canvas = fakeCanvas();
    paint?.(canvas.getContext("2d"), { ...plot, decorativeColour });
    return canvas.calls;
  };
  /** Lines down the whole plot: the picker's and the cursor's. */
  const markLines = (calls: Call[]) =>
    calls.filter(
      (c, i) =>
        c.op === "moveTo" &&
        c.args[1] === plot.top &&
        calls[i + 1]?.op === "lineTo" &&
        calls[i + 1].args[0] === c.args[0] &&
        calls[i + 1].args[1] === plot.top + plot.height,
    ).length;
  const markBoth = () => {
    store().getState().setPicker({ hue: 1, brightness: 0.5 });
    store().getState().setMode("adjust");
    store().getState().setCursor({ hue: -2, inputRgb: [0.2, 0.3, 0.4], outputRgb: [0.3, 0.3, 0.3], local: { x: 5, y: 5 } });
  };

  it("edits the curve in core's node-curve editor, wrapping at the ends of the hue axis", () => {
    const nodes = raised(0.8);
    const r = rig(deriveAll(withCurve("shadows", "saturation", nodes)));
    const m = keep(r.mount(EqualiserGraph, { ring: "shadows", channel: "saturation" }));
    expect(findAll(m.tree, (e) => e.type === "canvas")).toEqual([]);
    const editor = editorOf(m);
    expect(editor).toMatchObject({
      label: "Saturation curve",
      periodic: true,
      baseline: 0.5,
      minGap: MIN_X_DISTANCE,
      minNodes: MIN_NODES,
      maxNodes: MAX_NODES,
      aspect: PLOT_ASPECT,
    });
    expect(editor.nodes).toEqual(nodes);
    for (const x of [0, 0.13, 0.5, 0.97]) expect(editor.evaluate?.(x)).toBe(samplePeriodic(nodes, x));
    const hsb = (x: number) => [curveXToHue(x), backgroundSaturation("saturation", "shadows"), RING_BRIGHTNESS.shadows] as const;
    expect(editor.axisGradient).toBe(gradients.sample((x) => hsbToDisplaySrgb([...hsb(x)]), 37));
    const drawn = [...editor.axisGradient!.matchAll(/rgb\((\d+), (\d+), (\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2]), Number(m[3])]);
    expect(drawn).toEqual(
      Array.from({ length: 37 }, (_, i) => hsbToDisplaySrgb([...hsb(i / 36)]).map((v) => Math.round(v * 255))),
    );
  });

  it("writes a gesture's nodes live and commits each edit under its own name", () => {
    const r = rig();
    const m = keep(r.mount(EqualiserGraph, { ring: "shadows", channel: "saturation" }));
    const editor = editorOf(m);
    editor.onChange?.(raised(0.8));
    expect(readParams(r.develop.getState().paramBag).curves.shadows.saturation).toEqual(raised(0.8));
    expect(r.commits).toEqual([]);
    for (const edit of ["add", "move", "remove", "flatten"] as const) editor.onCommit?.(edit);
    expect(r.commits).toEqual([
      "Colour Equalizer add node",
      "Colour Equalizer curve",
      "Colour Equalizer remove node",
      "Colour Equalizer reset node",
    ]);
    expect(r.details).toEqual(Array(4).fill("Shadows saturation"));
  });

  it("keeps a node dragged to the right edge short of the wrap, so the nodes keep their order", () => {
    const r = rig();
    const m = keep(r.mount(EqualiserGraph, { ring: "shadows", channel: "saturation" }));
    const nodes = defaultCurve().map((n, k, all) => (k === all.length - 1 ? { x: 1, y: 0.7 } : n));
    editorOf(m).onChange?.(nodes);
    const stored = readParams(r.develop.getState().paramBag).curves.shadows.saturation;
    expect(stored[0]).toEqual(defaultCurve()[0]);
    expect(stored[stored.length - 1]).toEqual({ x: MAX_NODE_X, y: 0.7 });
  });

  it("paints the ring's colours behind the curve, across the plot", () => {
    const r = rig();
    const m = keep(r.mount(EqualiserGraph, { ring: "shadows", channel: "saturation" }));
    const draws = painted(editorOf(m).paintBackground).filter((c) => c.op === "drawImage");
    expect(draws.map((c) => c.args.slice(1))).toEqual([[plot.left, plot.top, plot.width, plot.height]]);
  });

  it("leaves the ring's colours out while Colour in controls is off, keeping the picker's line", () => {
    const r = rig();
    store().getState().setPicker({ hue: 1, brightness: 0.5 });
    const m = keep(r.mount(EqualiserGraph, { ring: "shadows", channel: "saturation" }));
    const calls = painted(editorOf(m).paintBackground, false);
    expect(calls.filter((c) => c.op === "drawImage")).toEqual([]);
    expect(markLines(calls)).toBe(2);
  });

  it("in the dock marks the photo's picker and its on-image cursor, the lines under the curve and the marker over it", () => {
    const r = rig();
    markBoth();
    const m = keep(r.mount(EqualiserGraph, { ring: "shadows", channel: "saturation" }));
    const editor = editorOf(m);
    // The picker's line and the cursor's, each a dark outline under its colour.
    expect(markLines(painted(editor.paintBackground))).toBe(4);
    const over = painted(editor.paintOverlay);
    expect(markLines(over)).toBe(0);
    expect(over.filter((c) => c.op === "arc").length).toBeGreaterThan(0);
  });

  it("draws the picker's line light over a dark outline whatever the theme, since it sits on the ring's colours", () => {
    for (const surface of ["rgb(30, 30, 30)", "rgb(240, 238, 230)"]) {
      vi.stubGlobal("getComputedStyle", () => ({ backgroundColor: surface }));
      const r = rig();
      store().getState().setPicker({ hue: 1, brightness: 0.5 });
      const m = keep(r.mount(EqualiserGraph, { ring: "shadows", channel: "saturation" }));
      const strokes = painted(editorOf(m).paintBackground)
        .filter((c) => c.op === "set:strokeStyle")
        .map((c) => c.args[0]);
      expect(strokes).toEqual(["rgba(0, 0, 0, 0.75)", "rgba(255, 255, 255, 0.95)"]);
    }
  });

  it("in a mask names its history steps as the mask's", () => {
    const r = rig({}, {});
    const m = keep(r.mount(EqualiserGraph, { ring: "shadows", channel: "saturation" }));
    editorOf(m).onCommit?.("move");
    expect(r.commits).toEqual(["mask: Mask Colour Equalizer curve"]);
  });

  it("in a mask edits the mask's curve, not the photo's", () => {
    const own = raised(0.8);
    const r = rig(deriveAll(withCurve("shadows", "saturation", raised(0.2))), deriveAll(withCurve("shadows", "saturation", own)));
    const m = keep(r.mount(EqualiserGraph, { ring: "shadows", channel: "saturation" }));
    expect(editorOf(m).nodes).toEqual(own);
  });

  it("in a mask marks neither the photo's picker nor its on-image cursor", () => {
    const r = rig({}, {});
    markBoth();
    const m = keep(r.mount(EqualiserGraph, { ring: "shadows", channel: "saturation" }));
    const editor = editorOf(m);
    expect(markLines(painted(editor.paintBackground))).toBe(0);
    expect(painted(editor.paintOverlay).filter((c) => c.op === "arc")).toEqual([]);
  });

  it("in a mask resets the mask's curve, leaving the photo's alone", () => {
    const photo = deriveAll(withCurve("shadows", "saturation", raised(0.2)));
    const own = withCurve("shadows", "saturation", raised(0.8));
    const r = rig(photo, deriveAll(own));
    const m = keep(r.mount(EqualiserGraph, { ring: "shadows", channel: "saturation" }));
    editorOf(m).onReset?.();
    expect(readParams(r.mask.getState().bag)).toEqual(readParams(deriveAll(withCurve("shadows", "saturation", defaultCurve(), own))));
    expect(r.develop.getState().paramBag).toEqual(photo);
    expect(r.commits).toEqual(["mask: Mask Colour Equalizer reset curve"]);
  });
});
