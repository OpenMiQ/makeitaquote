import { isGenericFontFamily } from '../font/catalogue'
import type { FontWeight } from '../theme/types'

/**
 * Quotes every family in a comma-separated list, leaving generic keywords and already-quoted names alone.
 *
 * `@napi-rs/canvas` 1.0.12+ parses `ctx.font` like Blink, which rejects the whole value when an unquoted family is not a valid CSS identifier sequence (the `1c` in `M PLUS Rounded 1c`) and silently keeps the previous font instead.
 */
export function cssFontFamily(families: string): string {
  return (families.match(/"[^"]*"|'[^']*'|[^,]+/g) ?? [])
    .map((family) => family.trim())
    .filter((family) => family !== '')
    .map((family) =>
      /^["']/.test(family) || isGenericFontFamily(family)
        ? family
        : `"${family.replace(/["\\]/g, '\\$&')}"`,
    )
    .join(', ')
}

/**
 * Builds the CSS font shorthand a canvas context expects.
 *
 * `italic` is the one style keyword this package sets from markdown — Skia (`@napi-rs/canvas`) synthesizes an oblique for it even when a family has no dedicated italic face, the same way browsers do, so there is no bold-style `syntheticBoldWidth()`-equivalent detection needed for it.
 */
export function fontString(
  weight: FontWeight,
  size: number,
  family: string,
  italic = false,
): string {
  const stylePrefix = italic ? 'italic ' : ''
  const weightPart = weight === 'normal' ? '' : `${weight} `
  return `${stylePrefix}${weightPart}${size}px ${cssFontFamily(family)}`
}
