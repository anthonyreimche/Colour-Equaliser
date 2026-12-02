// What sits behind each channel's curve (_draw_graph_background_hsb in
// iop/colorequal.c): the ring's colours with the channel's own effect running
// up the y axis, the hue axis strip's colours, and the plot's shape.

import { channelValue, curveXToHue, wrapHuePi, type Channel } from "./curve";
import { REFERENCE_SATURATION, RING_BRIGHTNESS, type Ring } from "./rings";
import { hsbToDisplaySrgb, type Vec3 } from "./ucs";

export const GRAPH_RES = 360;
export const GRADIENT_SLICES = 48;
/** The plot's height over its width. */
export const PLOT_ASPECT = 0.7;

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** _graph_background_hsb: the ring's colour at curve x, with the channel's
 *  effect at y applied to it. */
export function backgroundHsb(channel: Channel, x: number, y: number, ringBrightness: number, saturation: number): Vec3 {
  const hue = curveXToHue(x);
  switch (channel) {
    case "hue":
      return [wrapHuePi(hue + channelValue(channel, y)), saturation, ringBrightness];
    case "brightness":
      return [hue, saturation, clamp01(ringBrightness * channelValue(channel, y))];
    default:
      return [hue, clamp01(saturation * channelValue(channel, y)), ringBrightness];
  }
}

/** The hue tab keeps the reference ring so its lightness cue stays readable;
 *  the other tabs boost it for contrast. */
export function backgroundSaturation(channel: Channel, ring: Ring): number {
  const reference = REFERENCE_SATURATION[ring];
  return channel === "hue" ? reference : clamp01(reference * 1.35);
}

export interface BackgroundImage {
  width: number;
  height: number;
  data: Uint8ClampedArray<ArrayBuffer>;
}

const backgrounds = new Map<string, BackgroundImage>();

/** GRAPH_RES × GRADIENT_SLICES RGBA of the background, the vivid end of the
 *  channel's effect at the top row, memoised per ring and channel. */
export function backgroundImage(ring: Ring, channel: Channel): BackgroundImage {
  const key = `${ring}/${channel}`;
  const cached = backgrounds.get(key);
  if (cached) return cached;
  const data = new Uint8ClampedArray(GRAPH_RES * GRADIENT_SLICES * 4);
  const brightness = RING_BRIGHTNESS[ring];
  const saturation = backgroundSaturation(channel, ring);
  for (let slice = 0; slice < GRADIENT_SLICES; slice++) {
    const y = (GRADIENT_SLICES - slice) / GRADIENT_SLICES;
    for (let k = 0; k < GRAPH_RES; k++) {
      const rgb = hsbToDisplaySrgb(backgroundHsb(channel, k / (GRAPH_RES - 1), y, brightness, saturation));
      const o = (slice * GRAPH_RES + k) * 4;
      data[o] = Math.round(rgb[0] * 255);
      data[o + 1] = Math.round(rgb[1] * 255);
      data[o + 2] = Math.round(rgb[2] * 255);
      data[o + 3] = 255;
    }
  }
  const image = { width: GRAPH_RES, height: GRADIENT_SLICES, data };
  backgrounds.set(key, image);
  return image;
}

/** The axis strip's colours: the ring at the reference saturation across the
 *  hue axis, as CSS stops. */
export function axisStops(ring: Ring, channel: Channel, count = 36): { at: number; css: string }[] {
  const brightness = RING_BRIGHTNESS[ring];
  const saturation = backgroundSaturation(channel, ring);
  const stops: { at: number; css: string }[] = [];
  for (let i = 0; i <= count; i++) {
    const at = i / count;
    const rgb = hsbToDisplaySrgb([curveXToHue(at), saturation, brightness]);
    stops.push({ at, css: `rgb(${Math.round(rgb[0] * 255)}, ${Math.round(rgb[1] * 255)}, ${Math.round(rgb[2] * 255)})` });
  }
  return stops;
}
