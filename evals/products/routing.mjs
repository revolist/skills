import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Product workflow selection only: optional shared skills are not scored.
export const cases = [
  { id: 'axes', prompt: 'Explore a dataset by region and month, allow users to change dimensions and measures, then drill into the contributing facts.', expected: ['revogrid-pivot'] },
  { id: 'statement', prompt: 'Build a fixed financial P&L with defined account rows, actual versus budget, prior-year periods and traceable postings.', expected: ['revogrid-reporting'] },
  { id: 'dependencies', prompt: 'Move a predecessor task past a holiday and check dependent task finish dates, baselines and progress.', expected: ['revogrid-gantt'] },
  { id: 'rooms', prompt: 'Move bookings between conference rooms; reject blocked times, permit adjacent appointments, and detect overlaps per room.', expected: ['revogrid-scheduler'] },
  { id: 'workbook', prompt: 'Open XLSX with two tabs, edit a formula reference, undo and save with numeric formats intact.', expected: ['revogrid-spreadsheet'] },
  { id: 'cards', prompt: 'Move CRM cards between stages on a remotely paginated board and verify persisted changes and authoritative lane counts.', expected: ['revogrid-kanban'] },
  { id: 'core', prompt: 'Validate editable quantity in a basic table, accept zero, reject negative edits. Stay Core only.', expected: [] },
  { id: 'history', prompt: 'Enable undo and remote pagination on my existing Pro data grid.', expected: [] },
  { id: 'mixed', prompt: 'Add a card pipeline view and a resource booking view, preserving the existing project dependency timeline untouched.', expected: ['revogrid-kanban', 'revogrid-scheduler'] },
  { id: 'handoff', prompt: 'Use analytical axes to create an interactive Pivot and also build a separate fixed P&L statement for finance.', expected: ['revogrid-pivot', 'revogrid-reporting'] },
  { id: 'export', prompt: 'Change the formula in worksheet A and verify a linked Pivot total recomputes when the workbook refreshes.', expected: ['revogrid-spreadsheet', 'revogrid-pivot'] },
];

const products = new Set(cases.flatMap(({ expected }) => expected));
const shared = new Set(['revogrid', 'revogrid-pro', 'revogrid-upgrade', 'revogrid-design']);

export function score(answers) {
  return cases.map(({ id, expected }) => {
    const actual = answers?.[id];
    const valid = Array.isArray(actual) && actual.every((name) => products.has(name) || shared.has(name)) && new Set(actual).size === actual.length;
    return { id, expected, actual, pass: valid && JSON.stringify(actual.filter((name) => products.has(name)).sort()) === JSON.stringify([...expected].sort()) };
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === '--prompts') {
    console.log(JSON.stringify(cases.map(({ id, prompt }) => ({ id, prompt })), null, 2));
  } else {
    const results = score(JSON.parse(readFileSync(process.argv[2], 'utf8')));
    console.log(JSON.stringify(results, null, 2));
    if (results.some(({ pass }) => !pass)) process.exitCode = 1;
  }
}
