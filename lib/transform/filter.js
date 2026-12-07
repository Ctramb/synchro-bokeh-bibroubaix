// Keep only events that carry date info. 7/92 unique events have none (no
// `timings` at all — permanent/to-be-scheduled activities) — excluded by
// default (Q3 of the G0 gate, confirmed by Cécile).
export function makeEventFilter() {
  return (event) => Array.isArray(event?.timings) && event.timings.length > 0;
}
