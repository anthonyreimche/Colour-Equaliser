// A row of kit segmented tabs that shows short names when the full ones would
// not fit: the kit's segments never shrink below their text, so a narrow dock,
// a mask card or Larger text would otherwise clip the last one. A hidden copy
// of the row with the full names is measured against the room the row has,
// again whenever either changes size, and the short names carry the full ones
// as tooltips.

import { api, h } from "./runtime";

export interface FitTab {
  value: string;
  label: string;
  short: string;
}

export interface FitTabsProps {
  value: string;
  options: readonly FitTab[];
  onChange: (value: string) => void;
}

/** Sub-pixel layout rounding is not overflow. */
const SLACK = 0.5;

export function FitTabs({ value, options, onChange }: FitTabsProps) {
  const { useLayoutEffect, useRef, useState } = api().react;
  const { SegmentedControl } = api().ui;
  const room = useRef<HTMLDivElement | null>(null);
  const probe = useRef<HTMLDivElement | null>(null);
  const [compact, setCompact] = useState(false);

  useLayoutEffect(() => {
    const box = room.current;
    const full = probe.current;
    if (!box || !full) return;
    const measure = () => setCompact(full.getBoundingClientRect().width > box.getBoundingClientRect().width + SLACK);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(full);
    return () => observer.disconnect();
  }, []);

  const fullOptions = options.map(({ value: v, label }) => ({ value: v, label }));
  const shown = compact ? options.map(({ value: v, label, short }) => ({ value: v, label: short, title: label })) : fullOptions;

  return h(
    "div",
    { ref: room, style: { position: "relative", overflow: "hidden", minWidth: 0 } },
    h(SegmentedControl, { value, size: "sm", options: shown, onChange }),
    h(
      "div",
      {
        ref: probe,
        "aria-hidden": true,
        style: { position: "absolute", top: 0, left: 0, width: "max-content", visibility: "hidden", pointerEvents: "none" },
      },
      h(SegmentedControl, { value, size: "sm", options: fullOptions, onChange }),
    ),
  );
}
