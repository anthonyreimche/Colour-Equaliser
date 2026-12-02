// The tab row that falls back to short names when the full ones would not fit:
// it measures a hidden copy of the row with the full names against the room it
// has, again whenever either changes size (a narrower dock, Larger text).

import { afterEach, describe, expect, it, vi } from "vitest";
import { FitTabs, type FitTab } from "../src/FitTabs";
import { initRuntime } from "../src/runtime";
import type { SafelightAPI } from "../src/safelight";
import { findAll, type Element } from "./support/render";

const SegmentedControl = () => null;

const OPTIONS: FitTab[] = [
  { value: "shadows", label: "Shadows", short: "Shadows" },
  { value: "midtones", label: "Midtones", short: "Mids" },
  { value: "highlights", label: "Highlights", short: "Highs" },
];

class FakeObserver {
  static last: FakeObserver | null = null;
  observed: unknown[] = [];
  disconnected = false;
  constructor(readonly callback: () => void) {
    FakeObserver.last = this;
  }
  observe(el: unknown): void {
    this.observed.push(el);
  }
  disconnect(): void {
    this.disconnected = true;
  }
}

/** FitTabs rendered once with `compact` as its state, its two boxes `room`
 *  and `need` px wide, and its layout effect run. */
function mount(compact: boolean, widths: { room: number; need: number }) {
  const set = vi.fn<(v: boolean) => void>();
  const effects: (() => void | (() => void))[] = [];
  const react = {
    createElement: (type: unknown, props: Record<string, unknown> | null, ...children: unknown[]): Element => ({
      type,
      props: props ?? {},
      children,
    }),
    useState: () => [compact, set],
    useRef: <T>(current: T) => ({ current }),
    useLayoutEffect: (effect: () => void | (() => void)) => void effects.push(effect),
  };
  initRuntime({ react, ui: { SegmentedControl } } as unknown as SafelightAPI);
  vi.stubGlobal("ResizeObserver", FakeObserver);
  const onChange = vi.fn();
  const tree = FitTabs({ value: "midtones", options: OPTIONS, onChange }) as unknown as Element;
  const boxes = findAll(tree, (e) => typeof e.props.ref === "object" && e.props.ref !== null);
  const [room, probe] = boxes;
  const roomNode = { getBoundingClientRect: () => ({ width: widths.room }) };
  const probeNode = { getBoundingClientRect: () => ({ width: widths.need }) };
  (room.props.ref as { current: unknown }).current = roomNode;
  (probe.props.ref as { current: unknown }).current = probeNode;
  const cleanups = effects.map((e) => e());
  const controls = findAll(tree, (e) => e.type === SegmentedControl);
  return { tree, set, onChange, room, probe, roomNode, probeNode, controls, cleanups };
}

afterEach(() => {
  vi.unstubAllGlobals();
  FakeObserver.last = null;
});

describe("FitTabs", () => {
  it("switches to the short names when the full ones are wider than the row's room, as in a mask card", () => {
    expect(mount(false, { room: 170, need: 182 }).set).toHaveBeenLastCalledWith(true);
  });

  it("keeps the full names while they fit", () => {
    expect(mount(false, { room: 269, need: 182 }).set).toHaveBeenLastCalledWith(false);
    expect(mount(true, { room: 182, need: 182 }).set).toHaveBeenLastCalledWith(false);
  });

  it("measures again when the room or the full row's width changes, and stops when it goes", () => {
    const widths = { room: 269, need: 182 };
    const m = mount(false, widths);
    const observer = FakeObserver.last;
    expect(observer?.observed).toEqual([m.roomNode, m.probeNode]);
    widths.room = 175;
    widths.need = 209;
    observer?.callback();
    expect(m.set).toHaveBeenLastCalledWith(true);
    for (const c of m.cleanups) if (typeof c === "function") c();
    expect(observer?.disconnected).toBe(true);
  });

  it("shows the short names with each full name as its tooltip while compact", () => {
    const [shown, measured] = mount(true, { room: 170, need: 182 }).controls;
    expect(shown.props.options).toEqual([
      { value: "shadows", label: "Shadows", title: "Shadows" },
      { value: "midtones", label: "Mids", title: "Midtones" },
      { value: "highlights", label: "Highs", title: "Highlights" },
    ]);
    expect(measured.props.options).toEqual(OPTIONS.map(({ value, label }) => ({ value, label })));
  });

  it("shows the full names when they fit, the kit's small segmented control in both", () => {
    const m = mount(false, { room: 269, need: 182 });
    const [shown] = m.controls;
    expect(shown.props.options).toEqual(OPTIONS.map(({ value, label }) => ({ value, label })));
    expect(m.controls.map((c) => c.props.size)).toEqual(["sm", "sm"]);
    expect(shown.props.value).toBe("midtones");
    expect(shown.props.onChange).toBe(m.onChange);
  });

  it("keeps the measuring copy out of sight, out of reach and out of the layout", () => {
    const { probe, room } = mount(false, { room: 269, need: 182 });
    expect(probe.props["aria-hidden"]).toBe(true);
    expect(probe.props.style).toMatchObject({ position: "absolute", visibility: "hidden", width: "max-content" });
    expect(room.props.style).toMatchObject({ position: "relative", overflow: "hidden" });
  });
});
