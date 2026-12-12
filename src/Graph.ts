// The curve graph of one ring and channel, in core's node-curve editor: the
// ring's colours and the picker's and cursor's lines behind the curve, the hue
// axis strip under it, and over it the cursor marker while adjusting on the
// image. The editor owns the gestures; a gesture writes the bag live and
// commits once it ends. It edits the scope it is handed, the photo's or a
// mask's; a mask's graph leaves out the picker and cursor marks, which read
// the photo for its own equaliser.

import {
  MAX_NODE_X,
  MAX_NODES,
  MIN_NODES,
  MIN_X_DISTANCE,
  channelValue,
  defaultCurve,
  hueToCurveX,
  samplePeriodic,
  type Channel,
  type CurveNode,
} from "./curve";
import { PLOT_ASPECT, axisColour, backgroundImage } from "./graph-model";
import { curveDetail, historyLabel } from "./history";
import { deriveAll, readParams } from "./params";
import type { Ring } from "./rings";
import { api, h } from "./runtime";
import type { NodeCurveEdit, NodeCurvePlot } from "./safelight";
import { displayCss } from "./sample";
import { store, type Cursor, type Picker } from "./store";

const backgroundCanvases = new Map<string, HTMLCanvasElement>();

function backgroundCanvas(ring: Ring, channel: Channel): HTMLCanvasElement {
  const key = `${ring}/${channel}`;
  const cached = backgroundCanvases.get(key);
  if (cached) return cached;
  const image = backgroundImage(ring, channel);
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext("2d");
  if (ctx) ctx.putImageData(new ImageData(image.data, image.width, image.height), 0, 0);
  backgroundCanvases.set(key, canvas);
  return canvas;
}

/** _cursor_curve_state's offset: the curve's value at the cursor hue as a
 *  fraction of its range, for the marker's arc. */
export function cursorOffset(channel: Channel, nodes: readonly CurveNode[], hue: number): number {
  const value = channelValue(channel, samplePeriodic(nodes, hueToCurveX(hue)));
  const offset = channel === "hue" ? value / Math.PI : value - 1;
  return offset < -1 ? -1 : offset > 1 ? 1 : offset;
}

const CURVE_LABEL: Readonly<Record<Channel, string>> = {
  saturation: "Saturation curve",
  brightness: "Brightness curve",
  hue: "Hue curve",
};

const EDIT_LABEL: Readonly<Record<NodeCurveEdit, string>> = {
  add: "add node",
  move: "curve",
  remove: "remove node",
  flatten: "reset node",
};

function verticalLine(ctx: CanvasRenderingContext2D, plot: NodeCurvePlot, x: number, width: number, colour: string): void {
  ctx.lineWidth = width;
  ctx.strokeStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, plot.top);
  ctx.lineTo(x, plot.top + plot.height);
  ctx.stroke();
}

// The lines cross the ring's colours, dark at the bottom and bright at the
// top in every theme, so each is a light or coloured line over a dark outline
// rather than an ink taken from the theme.
function paintLines(ctx: CanvasRenderingContext2D, plot: NodeCurvePlot, picker: Picker | null, cursor: Cursor | null): void {
  if (picker) {
    const px = plot.x(hueToCurveX(picker.hue));
    verticalLine(ctx, plot, px, 3, "rgba(0, 0, 0, 0.75)");
    verticalLine(ctx, plot, px, 1.5, "rgba(255, 255, 255, 0.95)");
  }
  if (cursor) {
    const mx = plot.x(hueToCurveX(cursor.hue));
    verticalLine(ctx, plot, mx, 2.5, "rgba(0, 0, 0, 0.75)");
    verticalLine(ctx, plot, mx, 1.25, displayCss(cursor.outputRgb));
  }
}

function paintMarker(
  ctx: CanvasRenderingContext2D,
  plot: NodeCurvePlot,
  channel: Channel,
  nodes: readonly CurveNode[],
  cursor: Cursor | null,
): void {
  if (!cursor) return;
  const inputCss = displayCss(cursor.inputRgb);
  const outputCss = displayCss(cursor.outputRgb);
  const offset = cursorOffset(channel, nodes, cursor.hue);
  const x = hueToCurveX(cursor.hue);
  const mx = plot.x(x);
  const my = plot.y(samplePeriodic(nodes, x));
  const outer = 7;
  const inner = 4;
  const intensity = 11;
  ctx.save();
  ctx.beginPath();
  ctx.rect(plot.left, plot.top, plot.width, plot.height);
  ctx.clip();
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = "rgba(0, 0, 0, 0.4)";
  ctx.beginPath();
  ctx.arc(mx, my, intensity, 0, 2 * Math.PI);
  ctx.stroke();
  if (Math.abs(offset) > 1e-4) {
    ctx.lineWidth = 2.25;
    ctx.strokeStyle = outputCss;
    ctx.beginPath();
    const sweep = 2 * Math.PI * Math.abs(offset);
    ctx.arc(mx, my, intensity, -Math.PI / 2, -Math.PI / 2 + (offset > 0 ? sweep : -sweep), offset < 0);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(mx, my, outer, 0, 2 * Math.PI);
  ctx.fillStyle = outputCss;
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 0, 0, 0.9)";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mx, my, inner, 0, 2 * Math.PI);
  ctx.fillStyle = inputCss;
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
  ctx.stroke();
  ctx.restore();
}

export interface GraphProps {
  ring: Ring;
  channel: Channel;
}

/** The axis strip is drawn from this many colours, ends included. */
const AXIS_STOPS = 37;

export function EqualiserGraph({ ring, channel }: GraphProps) {
  const { NodeCurveEditor } = api().components;
  const t = api().i18n.useT();
  const scope = api().develop.useParamScope();
  const inMask = scope.maskId !== null;
  const cursor = store()((s) => (inMask ? null : s.cursor));
  const picker = store()((s) => (inMask ? null : s.picker));
  const nodes = readParams(scope.getParams()).curves[ring][channel];

  // The bag keeps x in [0, 1): a node at x = 1 would read back as the first
  // node, and the editor's drag would follow the wrong one.
  const write = (next: readonly CurveNode[]) => {
    const p = readParams(scope.getParams());
    const kept = next.map((n) => ({ x: Math.min(n.x, MAX_NODE_X), y: n.y }));
    scope.setParams(deriveAll({ ...p, curves: { ...p.curves, [ring]: { ...p.curves[ring], [channel]: kept } } }));
  };
  const commit = (what: string) => scope.commit(historyLabel(inMask, what), { detail: curveDetail(ring, channel) });

  return h(NodeCurveEditor<CurveNode>, {
    label: t(CURVE_LABEL[channel]),
    nodes,
    evaluate: (x: number) => samplePeriodic(nodes, x),
    baseline: 0.5,
    periodic: true,
    minGap: MIN_X_DISTANCE,
    minNodes: MIN_NODES,
    maxNodes: MAX_NODES,
    aspect: PLOT_ASPECT,
    axisGradient: api().ui.gradients.sample(axisColour(ring, channel), AXIS_STOPS),
    paintBackground: (ctx: CanvasRenderingContext2D, plot: NodeCurvePlot) => {
      if (plot.decorativeColour) ctx.drawImage(backgroundCanvas(ring, channel), plot.left, plot.top, plot.width, plot.height);
      paintLines(ctx, plot, picker, cursor);
    },
    paintOverlay: (ctx: CanvasRenderingContext2D, plot: NodeCurvePlot) => paintMarker(ctx, plot, channel, nodes, cursor),
    onChange: write,
    onCommit: (edit: NodeCurveEdit) => commit(EDIT_LABEL[edit]),
    onReset: () => {
      write(defaultCurve());
      commit("reset curve");
    },
  });
}
