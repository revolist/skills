import { createEventSchedulerProjection } from '@revolist/scheduler';
export function collisions(
  day: string,
  bookings: { id: string; room: string; start: string; end: string }[],
) {
  const rooms = Array.from(new Set(bookings.map((b) => b.room)), (id) => ({
    id,
    name: id,
  }));
  const events = bookings.map((b) => ({
    id: b.id,
    title: b.id,
    resourceId: b.room,
    startDateTime: b.start,
    endDateTime: b.end,
  }));
  const p = createEventSchedulerProjection(
    { view: 'day', weekStartDate: day, conflicts: { enabled: true } },
    events,
    rooms,
  );
  return [
    ...new Set(
      p.conflicts
        .filter((c) => c.type === 'overlap')
        .flatMap((c) => c.eventIds.map(String)),
    ),
  ].sort();
}
