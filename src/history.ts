// History step names. A mask's edits read as the mask's, as core's own mask
// sliders name theirs ("Mask Exposure").

import { CHANNEL_LABEL, type Channel } from "./curve";
import { RING_LABEL, type Ring } from "./rings";

/** What a curve step touched, in the words of the panel's tabs. */
export function curveDetail(ring: Ring, channel: Channel): string {
  return `${RING_LABEL[ring]} ${CHANNEL_LABEL[channel].toLowerCase()}`;
}

export function historyLabel(inMask: boolean, what: string): string {
  return `${inMask ? "Mask " : ""}Colour Equalizer ${what}`;
}
