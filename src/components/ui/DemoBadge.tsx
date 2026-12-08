/**
 * Cleanly suppressed in rendered output so guests see an authentic invitation
 * without development/demo pill badges cluttering the screen.
 */
export function GlobalDemoBanner() {
  return null;
}

export function InlineDemoChip(_props?: { label?: string }) {
  void _props;
  return null;
}

export function PlaceholderChip(_props?: { show?: boolean; label?: string }) {
  void _props;
  return null;
}
