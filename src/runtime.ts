// The scoped API captured at activate(), and createElement off the app's React
// (extensions must never bundle their own copy; a second React breaks hooks).

import type { Attributes, ComponentType, ReactElement, ReactNode } from "react";
import type { SafelightAPI } from "./safelight";

let current: SafelightAPI | null = null;

export function initRuntime(api: SafelightAPI): void {
  current = api;
}

export function api(): SafelightAPI {
  if (!current) throw new Error("[colour-equaliser] api() called before activate()");
  return current;
}

export function h<P extends object>(
  type: string | ComponentType<P>,
  props?: (Attributes & Partial<P>) | null,
  ...children: ReactNode[]
): ReactElement {
  // Children come positionally, so props are Partial for the caller and whole
  // again where React takes them.
  return api().react.createElement(type as ComponentType<P>, props as (Attributes & P) | null | undefined, ...children);
}
