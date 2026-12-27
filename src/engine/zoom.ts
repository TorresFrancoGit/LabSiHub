import type { ViewportState } from '../types/scene';
import type { Rect } from './geometry';

export const MIN_ZOOM = 0.15;
export const MAX_ZOOM = 4.0;

export const ZOOM_PRESETS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3] as const;

export function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(zoom * 1000) / 1000));
}

/**
 * Computes a new viewport zoomed to `targetZoom` while keeping screen point (anchorX, anchorY) fixed.
 */
export function zoomAroundPoint(
  viewport: ViewportState,
  targetZoom: number,
  anchorX: number,
  anchorY: number,
): ViewportState {
  const nextZoom = clampZoom(targetZoom);
  const worldX = (anchorX - viewport.x) / viewport.zoom;
  const worldY = (anchorY - viewport.y) / viewport.zoom;
  return {
    zoom: nextZoom,
    x: anchorX - worldX * nextZoom,
    y: anchorY - worldY * nextZoom,
  };
}

/**
 * Steps zoom cleanly in/out while anchored to the center of the canvas container.
 */
export function stepZoomCentered(
  viewport: ViewportState,
  direction: 'in' | 'out',
  containerW: number,
  containerH: number,
): ViewportState {
  const factor = direction === 'in' ? 1.2 : 1 / 1.2;
  const raw = viewport.zoom * factor;
  // Gently snap near 100% so users land cleanly on 1.0x
  const target = Math.abs(raw - 1) < 0.06 ? 1 : raw;
  return zoomAroundPoint(viewport, target, containerW / 2, containerH / 2);
}

/**
 * Smooth logarithmic wheel/pinch zoom handler with damped trackpad pinch sensitivity.
 */
export function computeWheelZoom(
  viewport: ViewportState,
  deltaY: number,
  isPinchGesture: boolean,
  mouseX: number,
  mouseY: number,
): ViewportState {
  const clampedDelta = Math.max(-180, Math.min(180, deltaY));
  const sensitivity = isPinchGesture ? 0.0085 : 0.0018;
  const factor = Math.exp(-clampedDelta * sensitivity);
  return zoomAroundPoint(viewport, viewport.zoom * factor, mouseX, mouseY);
}

export interface FitInsets {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export function computeFitViewport(
  bounds: Rect,
  containerW: number,
  containerH: number,
  insets: FitInsets,
  maxZoom = 1.35,
): ViewportState {
  const availW = Math.max(200, containerW - insets.left - insets.right);
  const availH = Math.max(200, containerH - insets.top - insets.bottom);
  const zoom = clampZoom(
    Math.min(maxZoom, Math.min(availW / (bounds.width + 88), availH / (bounds.height + 88))),
  );
  const cx = bounds.x + bounds.width / 2;
  const cy = bounds.y + bounds.height / 2;
  return {
    zoom,
    x: insets.left + availW / 2 - cx * zoom,
    y: insets.top + availH / 2 - cy * zoom,
  };
}
