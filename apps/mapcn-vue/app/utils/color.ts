/** Formats the red, green and blue channels of a colour as a CSS `rgb()` value. */
export function rgbCss(color: readonly number[]): string {
  return `rgb(${color[0]}, ${color[1]}, ${color[2]})`;
}
