// Shared light-mode chart styling so every recharts chart in the progress
// section looks like one system rather than reinventing axes each time.
export const CHART_SURFACE = "#ffffff";
export const GRID_COLOR = "#e5e5e5"; // neutral-200, one step off the white surface
export const AXIS_TEXT_COLOR = "#737373"; // neutral-500
export const MARKER_RING_COLOR = "#ffffff"; // surface ring around dots/markers

export const tooltipStyle = {
  background: "#ffffff",
  border: "1px solid #e5e5e5",
  borderRadius: 8,
  fontSize: 12,
  color: "#171717",
  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
};

export const axisTick = { fill: AXIS_TEXT_COLOR, fontSize: 11 };
