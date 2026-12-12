// Colour Equalizer in the interface's language (Safelight 3.2.11, #326). Its
// text is keyed by the English: the panel and graph read it through api.i18n,
// and what it registers (the panel's title) Safelight translates under the
// same key. Every locale file translates every key the extension shows, and
// History's step names stay English, since they are saved with the edit.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import manifest from "../safelight.json";
import { CHANNELS } from "../src/curve";
import { EqualiserGraph } from "../src/Graph";
import { activate, deactivate } from "../src/index";
import { EqualiserPanel } from "../src/Panel";
import type { DevelopParams, DevelopState, PanelContribution, ParamScope, SafelightAPI } from "../src/safelight";
import { store } from "../src/store";
import { fakeStore } from "./support/fake-store";
import { gradients } from "./support/gradients";
import { fakeI18n } from "./support/i18n";
import { findAll, renderer, stubDom, textOf, type Element } from "./support/render";

const LOCALES = Object.fromEntries(
  Object.entries(import.meta.glob<Record<string, string>>("../locales/*.json", { eager: true, import: "default" })).map(([path, table]) => [
    path.replace(/^.*\/|\.json$/g, ""),
    table,
  ]),
);
const locale = (code: string): Record<string, string> => LOCALES[code];
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

const Slider = () => null;
const Panel = () => null;
const Button = () => null;
const Select = () => null;
const Field = () => null;
const Section = () => null;
const Row = () => null;
const Stack = () => null;
const PickerButton = () => null;
const NodeCurveEditor = () => null;

/** The API activate() and the components reach, over a photo bag, inside a
 *  mask when `inMask`, in `language`. */
function rig({ inMask = false, language = "en", messages = {} as Record<string, string> } = {}) {
  const { i18n, asked } = fakeI18n(language, messages);
  const panels: PanelContribution[] = [];
  const commits: string[] = [];
  const develop = fakeStore<DevelopState>({
    photoId: "p1",
    params: {} as DevelopParams,
    previewParams: null,
    paramBag: {},
    histogram: null,
    setDynParams: (patch) => develop.setState((s) => ({ paramBag: { ...s.paramBag, ...patch } })),
    commitEdit: async (label) => void commits.push(label),
  } as Partial<DevelopState> as DevelopState);
  const mask = fakeStore({ bag: {} as Record<string, unknown> });
  const scope: ParamScope = inMask
    ? {
        maskId: "mask-1",
        getParam: (key) => mask.getState().bag[key],
        getParams: () => mask.getState().bag,
        setParams: (patch) => mask.setState((s) => ({ bag: { ...s.bag, ...patch } })),
        commit: (label) => void commits.push(label),
      }
    : {
        maskId: null,
        getParam: (key) => develop.getState().paramBag[key],
        getParams: () => develop.getState().paramBag,
        setParams: (patch) => develop.getState().setDynParams(patch),
        commit: (label) => void commits.push(label),
      };
  const settings = new Map<string, unknown>();
  const { react, mount } = renderer();
  const api = {
    version: 1,
    extensionId: "colour-equaliser",
    react,
    i18n,
    registerProcessingStage: () => undefined,
    unregisterProcessingStage: () => undefined,
    registerPanel: (c: PanelContribution) => void panels.push(c),
    settings: {
      get: <T,>(key: string, fallback: T) => (settings.has(key) ? (settings.get(key) as T) : fallback),
      set: (key: string, value: unknown) => void settings.set(key, value),
      onChange: () => () => undefined,
    },
    components: { Slider, Panel, NodeCurveEditor },
    ui: {
      Button,
      PickerButton,
      Field,
      Section,
      Select,
      Row,
      Stack,
      gradients,
      tokens: { surface0: "rgb(30, 30, 30)", textMuted: "muted", textSecondary: "secondary", textXs: "xs" },
    },
    stores: { create: fakeStore, useDevelopStore: develop },
    develop: {
      setCanvasTool: () => undefined,
      setPickDrag: () => undefined,
      useParamScope: () => scope,
      usePickDragHeld: () => false,
      useCanvasToolHeld: () => false,
      prewarmStages: () => undefined,
    },
  } as unknown as SafelightAPI;
  activate(api);
  return { asked, panels, commits, mount };
}

beforeEach(() => stubDom());

afterEach(() => {
  deactivate();
  vi.unstubAllGlobals();
});

/** Every key Colour Equalizer shows: what it registers, and what the panel and
 *  graph ask for in every state they have. */
function shownKeys(): Set<string> {
  const keys = new Set<string>([manifest.name]);
  const dock = rig();
  for (const p of dock.panels) keys.add(p.title);
  dock.mount(EqualiserPanel, {});
  for (const brightness of [0.1, 0.3, 0.6, 0.9]) {
    store().getState().setPicker({ hue: 1, brightness });
    dock.mount(EqualiserPanel, {});
  }
  for (const channel of CHANNELS) dock.mount(EqualiserGraph, { ring: "shadows", channel });
  for (const k of dock.asked) keys.add(k);
  deactivate();
  const masked = rig({ inMask: true });
  masked.mount(EqualiserPanel, {});
  for (const k of masked.asked) keys.add(k);
  return keys;
}

describe("Colour Equalizer in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    const files = Object.keys(LOCALES).sort();
    expect([...manifest.languages.available].sort()).toEqual(files);
    expect(manifest.minAppVersion).toBe("3.2.11");
  });

  it("translates every key it shows, in every language, with the same placeholders", () => {
    const keys = [...shownKeys()].sort();
    for (const code of manifest.languages.available) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) expect(placeholders(table[k]), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("labels the panel in the language in use, and keeps History's step names in English", () => {
    const fr = locale("fr");
    const r = rig({ language: "fr", messages: fr });
    store().getState().setPicker({ hue: 1, brightness: 0.3 });
    const m = r.mount(EqualiserPanel, {});
    const sliders = findAll(m.tree, (e: Element) => e.type === Slider);
    expect(sliders.map((s) => s.props.label)).toEqual([fr["White level"], fr.Neutrals, fr.Brightness, fr.Saturation, fr.Hue]);
    expect(findAll(m.tree, (e) => e.type === Button).map((e) => textOf(e).trim())).toEqual([fr["Adjust on image"]]);
    expect(textOf(m.tree)).toContain("50 % ombres, 50 % tons moyens");
    const options = findAll(m.tree, (e) => e.type === Panel)[0];
    expect(options.props).toMatchObject({ id: "Options", title: fr.Options });
    (sliders[0].props.onCommit as () => void)();
    expect(r.commits).toEqual(["Colour Equalizer white level"]);
  });

  it("names the graph's curve in the language in use", () => {
    const de = locale("de");
    const r = rig({ language: "de", messages: de });
    const m = r.mount(EqualiserGraph, { ring: "midtones", channel: "hue" });
    expect(m.tree.props.label).toBe(de["Hue curve"]);
  });
});
