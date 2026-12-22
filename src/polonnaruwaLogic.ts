export type Lang = 'en' | 'si';

export function wrapIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

export function getShortestOffset(index: number, activeIndex: number, length: number): number {
  if (length <= 0) return 0;
  let diff = index - activeIndex;
  const half = length / 2;
  if (diff > half) diff -= length;
  if (diff < -half) diff += length;
  return diff;
}

export interface CoverflowTransform {
  offset: number;
  visible: boolean;
  translateXPercent: number;
  translateZPx: number;
  rotateYDeg: number;
  scale: number;
  opacity: number;
  zIndex: number;
}

export function computeCoverflowTransform(
  index: number,
  activeIndex: number,
  length: number
): CoverflowTransform {
  const offset = getShortestOffset(index, activeIndex, length);
  const abs = Math.abs(offset);
  if (abs > 3) {
    return {
      offset,
      visible: false,
      translateXPercent: offset * 62,
      translateZPx: -420,
      rotateYDeg: offset > 0 ? -42 : 42,
      scale: 0.56,
      opacity: 0,
      zIndex: 1,
    };
  }
  const sign = offset === 0 ? 0 : offset > 0 ? 1 : -1;
  return {
    offset,
    visible: true,
    translateXPercent: offset * 56,
    translateZPx: -abs * 140,
    rotateYDeg: -sign * Math.min(abs * 24, 42),
    scale: offset === 0 ? 1 : Math.max(0.62, 1 - abs * 0.16),
    opacity: offset === 0 ? 1 : Math.max(0.35, 1 - abs * 0.24),
    zIndex: 20 - abs,
  };
}

export function resolveText(
  entry: { en: string; si: string } | undefined,
  lang: Lang,
  fallback = ''
): string {
  if (!entry) return fallback;
  return entry[lang] || entry.en || fallback;
}

export function projectGeoToSvg(
  lat: number,
  lng: number,
  bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number },
  width: number,
  height: number,
  pad = 60
): { x: number; y: number } {
  const xRatio = (lng - bounds.minLng) / (bounds.maxLng - bounds.minLng || 1);
  const yRatio = (bounds.maxLat - lat) / (bounds.maxLat - bounds.minLat || 1);
  return {
    x: Math.round((pad + xRatio * (width - pad * 2)) * 10) / 10,
    y: Math.round((pad + yRatio * (height - pad * 2)) * 10) / 10,
  };
}
