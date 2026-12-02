/** Stands in for the Google Fonts CSS API. */
export function cssFor(family: string, weights = [400]): string {
  return weights
    .map(
      (weight) => `@font-face {
  font-family: '${family}';
  font-style: normal;
  font-weight: ${weight};
  src: url(https://fonts.gstatic.com/s/test/v9/hash-${weight}.ttf) format('truetype');
}`,
    )
    .join('\n')
}
