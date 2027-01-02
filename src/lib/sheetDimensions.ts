import { SheetOrientation, SheetSize } from "../types";

export interface SheetDimensionsSpec {
  size: SheetSize;
  orientation: SheetOrientation;
  label: string;
  shortLabel: string;
  dimensionsLabel: string;
  pdfFormat: "a4" | "letter";
  pdfOrientation: "portrait" | "landscape";
  pdfUnit: "mm" | "in";
  widthValue: number;
  heightValue: number;
  /** CSS aspect-ratio string (width / height) matching the exact physical paper */
  aspectRatio: string;
  /** Numeric ratio width / height */
  ratio: number;
  /** Recommended preview max-width in px for workspace sheets */
  previewMaxWidthPx: number;
}

export function getSheetDimensions(
  size: SheetSize,
  orientation: SheetOrientation
): SheetDimensionsSpec {
  const isA4 = size === "A4";
  const isLandscape = orientation === "Landscape";

  const baseW = isA4 ? 210 : 8.5;
  const baseH = isA4 ? 297 : 11;
  const w = isLandscape ? baseH : baseW;
  const h = isLandscape ? baseW : baseH;
  const unit = isA4 ? "mm" : "in";
  const ratio = w / h;

  return {
    size,
    orientation,
    label: isA4 ? "ISO A4 Sheet" : "Exam Letter",
    shortLabel: isA4 ? "A4" : "Letter",
    dimensionsLabel: `${w} ${unit} × ${h} ${unit}`,
    pdfFormat: isA4 ? "a4" : "letter",
    pdfOrientation: isLandscape ? "landscape" : "portrait",
    pdfUnit: unit,
    widthValue: w,
    heightValue: h,
    aspectRatio: `${w} / ${h}`,
    ratio,
    previewMaxWidthPx: isLandscape ? (isA4 ? 860 : 800) : isA4 ? 610 : 650,
  };
}
