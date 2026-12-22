import { defineCustomElements } from '@revolist/revogrid/loader';
import {
  definePlugin,
  type CellTemplateProp,
  type ColumnRegular,
} from '@revolist/revogrid';
import { isolateNestedEdits } from './nested-boundary';
import { QuantitySummary } from './provider-cache';
import { defineLatestLoad } from './latest-load';

await defineCustomElements();
await customElements.whenDefined('revo-grid');

interface Row {
  id: string;
  quantity: number | string;
}

function cellProperties({ model, prop }: CellTemplateProp) {
  return { 'data-testid': String(model.id) + ':' + String(prop) };
}

function quantityColumn(overrides: Partial<ColumnRegular> = {}): ColumnRegular {
  return { prop: 'quantity', name: 'Quantity', cellProperties, ...overrides };
}

function grid(id: string, rows: Row[], columns = [quantityColumn()]) {
  const element = document.createElement('revo-grid');
  element.id = id;
  element.style.height = '240px';
  element.columns = columns;
  element.source = rows;
  return element;
}

function mount(id: string, element: HTMLElement) {
  document.getElementById(id)!.append(element);
}

const nestedLog = { parentEdits: 0, parentChecks: 0 };
const ParentValidator = definePlugin(
  ({ revogrid, addEventListener, onDestroy }) => {
    const boundary = revogrid.querySelector<HTMLElement>(
      '[data-nested-boundary]',
    )!;
    onDestroy(isolateNestedEdits(boundary));
    addEventListener('beforeedit', (event) => {
      if (event.target !== revogrid) return;
      nestedLog.parentChecks++;
      if (event.detail.val === '42') event.preventDefault();
    });
    addEventListener('afteredit', (event) => {
      if (event.target === revogrid) nestedLog.parentEdits++;
    });
  },
);

const parent = grid('outer', [{ id: 'parent', quantity: 11 }]);
const child = grid('inner', [
  { id: 'child', quantity: 21 },
  { id: 'child-next', quantity: 22 },
]);
parent.style.height = '420px';
child.style.height = '160px';
child.range = true;
const boundary = document.createElement('section');
boundary.slot = 'footer';
boundary.dataset.nestedBoundary = '';
boundary.append(child);
parent.append(boundary);
parent.plugins = [ParentValidator];
mount('nested', parent);

const pinned = grid(
  'pinned-grid',
  [{ id: 'regular', quantity: 31 }],
  [
    quantityColumn(),
    quantityColumn({ prop: 'reserve', name: 'Reserve', pin: 'colPinStart' }),
  ],
);
pinned.pinnedTopSource = [{ id: 'pinned', quantity: 32, reserve: 33 }];
mount('pinned', pinned);

const provider = grid('provider-grid', [{ id: 'provider', quantity: 51 }]);
const NotifyRows = definePlugin(({ providers }) => ({
  refresh: () => providers.data.refresh('rgRow'),
}));
provider.plugins = [QuantitySummary, NotifyRows];
mount('providers', provider);

const requests = new Map<
  string,
  { signal: AbortSignal; resolve: (value: string) => void }
>();
const LatestLoad = defineLatestLoad(
  (query, signal) =>
    new Promise((resolve) => {
      // Ignore abort in this fixture to exercise a response arriving after cancellation.
      requests.set(query, { signal, resolve });
    }),
);

async function startAsyncGrid() {
  const element = grid('async-grid', [{ id: 'async-row', quantity: 1 }]);
  element.plugins = [LatestLoad];
  mount('async', element);
  await element.componentOnReady();
  return { element, api: (await element.getPlugin(LatestLoad))! };
}

await Promise.all(
  [parent, child, pinned, provider].map((element) =>
    element.componentOnReady(),
  ),
);
const cache = (await provider.getPlugin(QuantitySummary))!;
const notifier = (await provider.getPlugin(NotifyRows))!;

const pluginChecks = {
  nestedLog,
  parent,
  child,
  pinned,
  provider,
  cache,
  notifier,
  QuantitySummary,
  NotifyRows,
  requests,
  startAsyncGrid,
};

declare global {
  interface Window {
    pluginChecks: typeof pluginChecks;
  }
}
window.pluginChecks = pluginChecks;
