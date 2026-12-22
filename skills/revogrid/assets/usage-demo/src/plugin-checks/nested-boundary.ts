// Core 4.35.0 compatibility for this nested editor. The child consumes these
// internal notifications before they reach the boundary and then the parent.
// Verify the installed Core version and remove this bridge when Core scopes them.
export function isolateNestedEdits(boundary: HTMLElement) {
  const stop = (event: Event) => event.stopPropagation();
  const events = ['celleditapply', 'rangeeditapply'];
  for (const event of events) boundary.addEventListener(event, stop);
  return () => {
    for (const event of events) boundary.removeEventListener(event, stop);
  };
}
