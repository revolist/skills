import { defineCustomElements } from '@revolist/revogrid/loader';
import { ClassFocusCounter, FunctionFocusCounter } from './plugins';
import { statusCell } from './status-cell';

await defineCustomElements();
await customElements.whenDefined('revo-grid');

const host = document.querySelector<HTMLElement>('#grid-host')!;
const output = document.querySelector<HTMLOutputElement>('#counters')!;
const mountButton = document.querySelector<HTMLButtonElement>('#mount-toggle')!;
const functionButton =
  document.querySelector<HTMLButtonElement>('#function-toggle')!;

let grid: HTMLRevoGridElement | undefined;
let useFunction = true;

async function showCounts() {
  const instance = grid;
  const classCounter = await instance?.getPlugin(ClassFocusCounter);
  const functionCounter = await instance?.getPlugin(FunctionFocusCounter);
  if (instance === grid) {
    output.textContent = JSON.stringify({
      class: classCounter?.getCounts() ?? null,
      function: functionCounter?.getCounts() ?? null,
    });
  }
}

function mountGrid() {
  const next = document.createElement('revo-grid');
  next.style.height = '240px';
  next.columns = [
    { prop: 'name', name: 'Name', sortable: true },
    { prop: 'status', name: 'Status', cellTemplate: statusCell },
  ];
  next.source = [
    { id: 'release', name: 'Release notes', status: 'Ready' },
    { id: 'audit', name: 'Audit', status: 'In progress' },
  ];
  next.plugins = useFunction
    ? [ClassFocusCounter, FunctionFocusCounter]
    : [ClassFocusCounter];
  grid = next;
  host.append(next);
}

functionButton.addEventListener('click', () => {
  if (!grid) return;
  useFunction = !useFunction;
  grid.plugins = useFunction
    ? [...grid.plugins, FunctionFocusCounter]
    : grid.plugins.filter((plugin) => plugin !== FunctionFocusCounter);
  functionButton.textContent = useFunction
    ? 'Remove function plugin'
    : 'Add function plugin';
  void showCounts();
});

mountButton.addEventListener('click', () => {
  if (grid) {
    grid.remove();
    grid = undefined;
    mountButton.textContent = 'Remount grid';
    functionButton.disabled = true;
  } else {
    mountGrid();
    mountButton.textContent = 'Unmount grid';
    functionButton.disabled = false;
  }
  void showCounts();
});

document.querySelector('#read-counters')!.addEventListener('click', () => {
  void showCounts();
});

mountGrid();
void showCounts();
