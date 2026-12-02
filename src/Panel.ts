// The Develop panel: Ansel's ring tabs (shadows / midtones / highlights) over
// its channel tabs (saturation / brightness / hue) over the graph, then the
// picker and the adjust-on-image switch, then a collapsed Options section with
// the white level, the neutral protection, the three smoothing radii and the
// interpolation. The options sit below the graph rather than on a tab of their
// own, as darktable's colour equalizer now has them, so the graph never hides.
// Sliders write the bag live and commit on release. The active tabs are
// extension settings, not edits.
//
// It edits whatever useParamScope hands it: the photo's bag in the dock, a
// mask's in the Masking panel's Adjust tab. The picker and Adjust on image
// read the photo for its own equaliser, so they show only in the dock. The
// mask card pads its contents already, so a mask's panel adds no padding and
// folds its options in a kit Section rather than a second indented panel.
//
// The photo's panel asks the renderer to build the stage ahead (its prepass
// programs take over a second to link on Direct3D): core does so when a panel
// is opened or its header hovered, not for one already open at launch.

import { CHANNEL_LABEL, CHANNELS, type Channel } from "./curve";
import { INTERPOLATIONS, type Interpolation } from "./field";
import { FitTabs, type FitTab } from "./FitTabs";
import { EqualiserGraph } from "./Graph";
import { historyLabel } from "./history";
import { DEFAULT_PARAMS, type Params } from "./model";
import { deriveAll, readParams } from "./params";
import { RINGS, type Ring } from "./rings";
import { api, h } from "./runtime";
import { brightnessLabel } from "./sample";
import { store } from "./store";

export const SETTING = { ring: "ring", channel: "channel", maskOptionsOpen: "maskOptionsOpen" } as const;

type OptionKey = keyof Omit<Params, "curves" | "interpolation">;

interface OptionSpec {
  key: OptionKey;
  /** Short enough for core's label column, Larger text included. */
  label: string;
  /** The history step's name. */
  name: string;
  title: string;
  min: number;
  max: number;
  step: number;
}

const GENERAL: readonly OptionSpec[] = [
  {
    key: "whiteLevel",
    label: "White level",
    name: "white level",
    title: "White level, in EV: the scene brightness the colour table reaches up to",
    min: -2,
    max: 8,
    step: 0.01,
  },
  {
    key: "neutralProtection",
    label: "Neutrals",
    name: "neutral protection",
    title: "Neutral protection: how strongly greys and near-greys are kept out of the edit",
    min: 0,
    max: 2,
    step: 0.01,
  },
];

const SMOOTHING: readonly OptionSpec[] = [
  {
    key: "sigmaL",
    label: "Brightness",
    name: "brightness smoothing",
    title: "Brightness smoothing, in %: how far an edit spreads to brighter and darker colours",
    min: 1,
    max: 100,
    step: 1,
  },
  {
    key: "sigmaRho",
    label: "Saturation",
    name: "saturation smoothing",
    title: "Saturation smoothing: how far an edit spreads to more and less saturated colours",
    min: 0.01,
    max: 2,
    step: 0.01,
  },
  {
    key: "sigmaTheta",
    label: "Hue",
    name: "hue smoothing",
    title: "Hue smoothing, in radians: how far an edit spreads to neighbouring hues",
    min: 0.01,
    max: 6.28,
    step: 0.01,
  },
];

const snap = (v: number, step: number): number => {
  const decimals = Math.max(0, -Math.floor(Math.log10(step)));
  return Number((Math.round(v / step) * step).toFixed(decimals));
};

const RING_LABEL: Readonly<Record<Ring, string>> = {
  shadows: "Shadows",
  midtones: "Midtones",
  highlights: "Highlights",
};
const RING_SHORT: Readonly<Record<Ring, string>> = {
  shadows: "Shadows",
  midtones: "Mids",
  highlights: "Highs",
};
const CHANNEL_SHORT: Readonly<Record<Channel, string>> = {
  saturation: "Sat",
  brightness: "Bright",
  hue: "Hue",
};
/** The picker icon's size, and the content height both tool buttons share so
 *  a text line shorter than the icon leaves them one height. */
const ICON = 12;
const INTERPOLATION_LABEL = ["Tetrahedral", "Trilinear", "Pyramid"] as const;

/** The saved ring tab; Shadows for anything else, such as the Options tab
 *  earlier releases saved. */
export function readRing(): Ring {
  const v = api().settings.get<string>(SETTING.ring, "shadows");
  return (RINGS as readonly string[]).includes(v) ? (v as Ring) : "shadows";
}

export function readChannel(): Channel {
  const v = api().settings.get<string>(SETTING.channel, "saturation");
  return (CHANNELS as readonly string[]).includes(v) ? (v as Channel) : "saturation";
}

export function EqualiserPanel() {
  const { useEffect, useState } = api().react;
  const { Panel, Slider, PickerIcon } = api().components;
  const { Button, Field, Section, Select, Row, Stack, tokens } = api().ui;
  const scope = api().develop.useParamScope();
  const inMask = scope.maskId !== null;
  const mode = store()((s) => s.mode);
  const picker = store()((s) => s.picker);
  const holdsPickDrag = api().develop.usePickDragHeld();
  const holdsCanvasTool = api().develop.useCanvasToolHeld();
  const photoId = api().stores.useDevelopStore((s) => s.photoId);
  const [ring, setRing] = useState<Ring>(readRing);
  const [channel, setChannel] = useState<Channel>(readChannel);
  const [maskOptionsOpen, setMaskOptionsOpen] = useState<boolean>(() => api().settings.get<boolean>(SETTING.maskOptionsOpen, false));

  useEffect(() => (inMask ? undefined : () => store().getState().setMode(null)), [inMask]);
  useEffect(() => {
    if (!inMask) api().develop.prewarmStages();
  }, [inMask, photoId]);
  // Core lets go of either tool on Escape or when another extension takes it.
  useEffect(() => {
    if (inMask) return;
    if ((mode === "pick" && !holdsPickDrag) || (mode === "adjust" && !holdsCanvasTool)) store().getState().setMode(null);
  }, [inMask, mode, holdsPickDrag, holdsCanvasTool]);

  const p = readParams(scope.getParams());
  const live = (): Params => readParams(scope.getParams());
  const apply = (next: Params) => scope.setParams(deriveAll(next));
  const commit = (what: string) => scope.commit(historyLabel(inMask, what));

  const slider = ({ key, label, name, title, min, max, step }: OptionSpec) =>
    h(Slider, {
      key,
      label,
      title,
      value: snap(p[key], step),
      min,
      max,
      step,
      defaultValue: DEFAULT_PARAMS[key],
      onChange: (v: number) => apply({ ...live(), [key]: v }),
      onCommit: () => commit(name),
    });

  const ringTabs = h(FitTabs, {
    key: "rings",
    value: ring,
    options: RINGS.map((value): FitTab => ({ value, label: RING_LABEL[value], short: RING_SHORT[value] })),
    onChange: (v: string) => {
      setRing(v as Ring);
      api().settings.set(SETTING.ring, v);
    },
  });

  // The group names the smoothing sliders for a screen reader, whose labels
  // alone repeat the channel tabs'.
  const optionControls = h(
    Stack,
    { gap: 6 },
    h(Stack, { key: "general", gap: 2 }, ...GENERAL.map(slider)),
    h(
      Section,
      { key: "smoothing", title: "Smoothing" },
      h("div", { role: "group", "aria-label": "Smoothing" }, h(Stack, { gap: 2 }, ...SMOOTHING.map(slider))),
    ),
    h(
      Field,
      { key: "interpolation", label: "Interpolation" },
      h(Select, {
        value: String(p.interpolation),
        ariaLabel: "Interpolation",
        options: INTERPOLATIONS.map((_, i) => ({ value: String(i), label: INTERPOLATION_LABEL[i] })),
        onChange: (v: string) => {
          apply({ ...live(), interpolation: Number(v) as Interpolation });
          commit("interpolation");
        },
      }),
    ),
  );

  const options = inMask
    ? h(
        Section,
        {
          key: "options",
          title: "Options",
          collapsible: true,
          open: maskOptionsOpen,
          onOpenChange: (open: boolean) => {
            setMaskOptionsOpen(open);
            api().settings.set(SETTING.maskOptionsOpen, open);
          },
        },
        optionControls,
      )
    : h(Panel, { key: "options", title: "Options", defaultOpen: false }, optionControls);

  const channelTabs = h(FitTabs, {
    key: "channels",
    value: channel,
    options: CHANNELS.map((value): FitTab => ({ value, label: CHANNEL_LABEL[value], short: CHANNEL_SHORT[value] })),
    onChange: (v: string) => {
      setChannel(v as Channel);
      api().settings.set(SETTING.channel, v);
    },
  });

  const toggle = (which: "pick" | "adjust") => store().getState().setMode(mode === which ? null : which);

  // The buttons never wrap and share one content box at least the icon's
  // height, so the row keeps one height at any dock width and text size; the
  // reading has a line of its own.
  const reading = picker ? brightnessLabel(picker.brightness) : "No sample";
  const tools = h(
    Stack,
    { key: "tools", gap: 4 },
    h(
      Row,
      { gap: 6 },
      h(
        Button,
        {
          size: "sm",
          active: mode === "pick",
          "aria-pressed": mode === "pick",
          title: "Mark a colour from the image on the graphs (Esc cancels)",
          style: { whiteSpace: "nowrap" },
          onClick: () => toggle("pick"),
        },
        h(Row, { gap: 4, align: "center", style: { minHeight: ICON } }, h(PickerIcon, { size: ICON }), "Pick"),
      ),
      h(
        Button,
        {
          size: "sm",
          active: mode === "adjust",
          "aria-pressed": mode === "adjust",
          title: "Adjust the active curve from the image: hover to mark its hue, scroll to shape the curve there (Shift coarse, Alt fine), right-click to add a node (Esc ends)",
          style: { whiteSpace: "nowrap" },
          onClick: () => toggle("adjust"),
        },
        h(Row, { gap: 4, align: "center", style: { minHeight: ICON } }, "Adjust on image"),
      ),
    ),
    h(
      "span",
      {
        title: reading,
        style: { minWidth: 0, fontSize: tokens.textXs, color: tokens.textMuted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
      },
      reading,
    ),
  );

  return h(
    "div",
    { style: { display: "flex", flexDirection: "column" } },
    h(
      Stack,
      { key: "curves", gap: 6, ...(inMask ? {} : { style: { padding: "6px 8px 8px" } }) },
      ringTabs,
      channelTabs,
      h(EqualiserGraph, { key: `${ring}/${channel}`, ring, channel }),
      inMask ? null : tools,
    ),
    options,
  );
}
