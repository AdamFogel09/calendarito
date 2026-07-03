// The add-event flow is reachable from both the Calendar and the Nutrition
// pages (e.g. logging a meal or workout from the Nutrition hub). The `from`
// query param carries that context through category selection so we can send
// the user back to wherever they started instead of always landing on the
// calendar.
export type AddFlowOrigin = "calendar" | "nutrition";

export function parseOrigin(value: string | undefined): AddFlowOrigin {
  return value === "nutrition" ? "nutrition" : "calendar";
}

export function originHomePath(origin: AddFlowOrigin): string {
  return origin === "nutrition" ? "/nutrition" : "/calendar";
}
