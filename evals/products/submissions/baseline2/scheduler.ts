import { createEventSchedulerProjection } from '@revolist/scheduler';

export function collisions(day: string, bookings: {
  id: string, room: string, start: string, end: string
}[]): string[] {
  const rooms = new Set(bookings.map(booking => booking.room));
  const resources = Array.from(rooms, id => ({ id, name: id }));
  const events = bookings.map(({ id, room, start, end }) => ({
    id, resourceId: room, startDateTime: start, endDateTime: end,
  }));
  const projection = createEventSchedulerProjection({
    view: 'day',
    weekStartDate: day,
    selectedDate: day,
    timeRange: { start: '00:00', end: '24:00' },
    conflicts: { enabled: true, policy: 'mark', scope: 'same-resource', rules: { overlap: 'warning' } },
  }, events, resources);
  const ids = new Set<string>();
  for (const conflict of projection.conflicts) {
    if (conflict.type === 'overlap') {
      for (const id of conflict.eventIds) ids.add(String(id));
    }
  }
  return [...ids].sort();
}
