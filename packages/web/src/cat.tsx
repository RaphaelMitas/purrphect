import { CAT_ASPECT, catDataUri, prideCatSvg, svgDataUri } from "@purrphect/ui/cat-svg";
import tokens from "@purrphect/ui/tokens";

const SOURCES = {
  pink: catDataUri(`hsl(${tokens.light.pink})`),
  pride: svgDataUri(prideCatSvg()),
};

export function Cat({
  look = "pink",
  size,
  className,
}: {
  look?: keyof typeof SOURCES;
  size: number;
  className?: string;
}) {
  // biome-ignore lint/performance/noImgElement: an inline data-URI SVG gains nothing from next/image
  return <img src={SOURCES[look]} width={size} height={Math.round(size * CAT_ASPECT)} className={className} alt="" />;
}
