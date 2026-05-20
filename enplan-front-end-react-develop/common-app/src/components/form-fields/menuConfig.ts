/**
 * Shared Popper/Menu configuration used by `SelectField` and `MultiSelectField`.
 *
 * This module centralizes the Popper options and related menu placement
 * constants so both single- and multi-select components behave consistently
 * across the app. The goal is maintainability: change the placement or
 * overflow/offset strategy in one place and have it apply everywhere.
 */
import type { PopperProps } from '@mui/material';

/**
 * Popper.js options passed via MUI `PopperProps.popperOptions`.
 * - `strategy: 'fixed'` avoids issues when the input lives inside transformed
 *   containers (e.g. slide-in panels).
 * - `computeStyles.adaptive: false` disables adaptive transforms that can
 *   produce a momentary placement flash when the menu first appears.
 * - `offset` provides a small gap between the input and the menu.
 * - `flip: false` prefers the configured placement (bottom-start) rather than
 *   automatically flipping to the opposite side.
 * - `preventOverflow` keeps the menu inside the viewport with a small padding.
 */
export const COMMON_POPPER_OPTIONS: PopperProps['popperOptions'] = {
  strategy: 'fixed',
  modifiers: [
    { name: 'computeStyles', options: { adaptive: false } },
    { name: 'offset', options: { offset: [0, 8] } },
    { name: 'flip', enabled: false },
    { name: 'preventOverflow', options: { padding: 8, boundary: 'viewport' } },
  ],
};

/** Default menu placement: open below the input, aligned to the left. */
export const COMMON_MENU_PLACEMENT = 'bottom-start';

/** Anchor origin used by MUI `Menu` to align the menu to the input. */
export const COMMON_ANCHOR_ORIGIN = { vertical: 'bottom', horizontal: 'left' } as const;

/** Transform origin used to control the menu enter/exit transform origin. */
export const COMMON_TRANSFORM_ORIGIN = { vertical: 'top', horizontal: 'left' } as const;

/**
 * Common `MenuProps`-like subset used by our form fields.
 * Components may spread this into their `MenuProps` and then provide
 * instance-specific overrides (e.g. `disablePortal`, `PaperProps.sx.width`)
 * without duplicating the Popper configuration.
 */
export const COMMON_MENU_PROPS = {
  PopperProps: { popperOptions: COMMON_POPPER_OPTIONS },
  placement: COMMON_MENU_PLACEMENT,
  anchorOrigin: COMMON_ANCHOR_ORIGIN,
  transformOrigin: COMMON_TRANSFORM_ORIGIN,
  disableAutoFocusItem: true,
};

/** Default export for convenience when a single object is preferred. */
export default COMMON_MENU_PROPS;
