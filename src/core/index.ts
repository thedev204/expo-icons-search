export { loadIconData, clearIconDataCache, formatCodepoint } from './iconData';
export type { IconMap, IconEntry } from './iconData';
export { getExpoIconsConfig, buildIconTagRegex, buildNamePropRegex, ALL_SETS } from './iconSetFilter';
export type { ExpoIconsConfig, IconSetName } from './iconSetFilter';
export { renderIconSvg, renderIconSvgToFile, getThemeColor, clearFontCache, clearSvgFileCache } from './svgRenderer';
