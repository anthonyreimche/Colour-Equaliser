// A copy of core's track gradients (src/ui/track-gradients.ts, Safelight
// 3.2.10) for the fake API, so a test sees the strings the app would draw.

type Rgb = readonly [number, number, number];
type Model = (hue: number, saturation: number, lightness: number) => Rgb;
type Stop = Rgb | { colour: Rgb; at: number };

const byte = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255);
const cssRgb = (rgb: Rgb) => `rgb(${rgb.map(byte).join(", ")})`;

function hslToRgb(hue: number, saturation: number, lightness: number): [number, number, number] {
  const s = saturation / 100;
  const l = lightness / 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + hue / 30) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)];
}

const percent = (v: number) => `${+(v * 100).toFixed(4)}%`;
const gradient = (stops: readonly string[]) => `linear-gradient(to right, ${stops.join(", ")})`;
const along = (count: number) => {
  const n = Math.max(2, Math.round(count));
  return Array.from({ length: n }, (_, i) => i / (n - 1));
};
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sample = (colour: (t: number) => Rgb, stops = 13) => gradient(along(stops).map((t) => cssRgb(colour(t))));

export const gradients = {
  hue: ({ saturation = 100, lightness = 50, from = 0, to = 360, stops = 13, toRgb = hslToRgb as Model } = {}) =>
    sample((t) => toRgb(from + (to - from) * t, saturation, lightness), stops),
  saturation: (hue: number, { lightness = 50, neutral, stops = 11, toRgb = hslToRgb as Model }: { lightness?: number; neutral?: Rgb; stops?: number; toRgb?: Model } = {}) => {
    if (!neutral) return sample((t) => toRgb(hue, t * 100, lightness), stops);
    const full = toRgb(hue, 100, lightness);
    return sample((t) => mix(neutral, full, t), stops);
  },
  lightness: (hue: number, { saturation = 100, stops = 11, toRgb = hslToRgb as Model }: { saturation?: number; stops?: number; toRgb?: Model } = {}) =>
    sample((t) => toRgb(hue, saturation, t * 100), stops),
  sample,
  stops: (colours: readonly Stop[]) =>
    gradient(colours.map((c) => ("colour" in c ? `${cssRgb(c.colour)} ${percent(c.at)}` : cssRgb(c)))),
  bands: (colours: readonly Rgb[]) =>
    gradient(colours.map((c, i) => `${cssRgb(c)} ${percent(i / colours.length)} ${percent((i + 1) / colours.length)}`)),
};
