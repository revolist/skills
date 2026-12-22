import { h, type CellTemplate } from '@revolist/revogrid';

export const statusCell: CellTemplate = (_createElement, { value }) => (
  <span class="task-status">{String(value ?? '')}</span>
);
