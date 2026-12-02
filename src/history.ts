// History step names. A mask's edits read as the mask's, as core's own mask
// sliders name theirs ("Mask Exposure").

export function historyLabel(inMask: boolean, what: string): string {
  return `${inMask ? "Mask " : ""}Colour Equalizer ${what}`;
}
