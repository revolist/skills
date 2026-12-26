import { createEventSchedulerProjection } from '@revolist/scheduler';

export function collisions(day: string, bookings: {
  id: string, room: string, start: string, end: string
}[]): string[] {
  const resources = Array.from(new Set(bookings.map(b => b.room)), id => ({ id, name: id }));
  const events = bookings.map(({ id, room, start, end }) => ({
    id, resourceId: room, startDateTime: start, endDateTime: end
  }));
  const { conflicts } = createEventSchedulerProjection({
    view: 'day', weekStartDate: day, selectedDate: day,
    timeRange: { start: '00:00', end: '24:00' },
    conflicts: { enabled: true, scope: 'same-resource', rules: { overlap: 'warning' } }
  }, events, resources);
  const ids = new Set<string>();
  for (const conflict of conflicts) {
    if (conflict.type === 'overlap') {
      for (const id of conflict.eventIds) ids.add(String(id));
    }
  }
  return [...ids].sort();
}
