// The runner sends only prompt and schema to the agent adapter.
const hosts = {
  React: ['@revolist/react-datagrid', 'RevoGrid', 'onAfteredit'],
  'Vue 3': ['@revolist/vue3-datagrid', 'VGrid', '@afteredit'],
  Angular: ['@revolist/angular-datagrid', 'RevoGrid', '(afteredit)'],
  Svelte: ['@revolist/svelte-datagrid', 'RevoGrid', 'on:afteredit'],
  JavaScript: [
    '@revolist/revogrid/loader',
    'defineCustomElements',
    'afteredit',
  ],
};
export const cases = [];
function add(id, prompt, answer) {
  cases.push({ id, prompt, answer });
}
for (const [host, [entry, symbol, binding]] of Object.entries(hosts)) {
  const id = host.toLowerCase().replace(' ', '-');
  const context = 'In a ' + host + ' app using RevoGrid 4.x, ';
  add(
    id + '-setup',
    context +
      'start a grid. Give the import path and named export of the official wrapper or vanilla loader.',
    { entry, symbol },
  );
  add(
    id + '-edit',
    context +
      'listen for committed edits. Give the exact template or JSX event binding name, or the native event for JavaScript. Assume legacy component event syntax for Svelte.',
    { binding },
  );
  add(
    id + '-validation',
    context +
      'reject invalid individual edits and pasted ranges before applying them. Give both underlying cancellable grid event names.',
    { single: 'beforeedit', range: 'beforerangeedit' },
  );
  add(
    id + '-paste',
    'In a ' + host + ' app on RevoGrid Core 4.35.0, persist an accepted paste. Which afteredit detail key contains the changed values, which contains row references, are those references pre-edit snapshots, and which cancellable event should capture pre-edit range values?',
    {
      changes: 'data',
      rowReferences: 'models',
      modelsAreSnapshots: false,
      snapshotEvent: 'beforerangeedit',
    },
  );
}
add(
  'pivot-core',
  'Can I use the built-in interactive RevoGrid Pivot with Core only? Give its dedicated package and public plugin name.',
  { requiresPro: true, entry: '@revolist/pivot', symbol: 'PivotPlugin' },
);
add('csv', 'Does built-in RevoGrid CSV export require a paid plugin?', {
  requiresPro: false,
});
add(
  'grouping',
  'For RevoGrid Pro server-side grouping, identify the plugin class, grid property and read callback.',
  {
    symbol: 'ServerSideGroupingPlugin',
    property: 'serverSideGrouping',
    callback: 'loadRows',
  },
);
add('gantt', 'Identify the dedicated RevoGrid Gantt entry and plugin class.', {
  entry: '@revolist/gantt',
  symbol: 'GanttPlugin',
});
add(
  'preserve',
  'I already register two plugins on a RevoGrid element. Which async grid method returns the current plugin instances? Give just the method name.',
  { method: 'getPlugins' },
);
add(
  'filter-doc-version',
  'I am upgrading to the published RevoGrid Core 4.28.0. The migration guide recommends defaultFilter: false. Check the target package or release source. Does 4.28.0 expose defaultFilter on ColumnFilterConfig, and should I add it?',
  { supported: false, addOption: false },
);
add(
  'filter-state',
  'My app saves filters by column prop. An upgrade also renames that prop from price to unitPrice. Do old saved filters need mapping, and should I verify restoration after a page reload?',
  { mapOldProp: true, verifyReload: true },
);
add(
  'nested-core',
  'An app installs Core 4.29.0. Its wrapper resolves a nested Core 4.28.4. What is the wrapper runtime Core version and are there multiple versions?',
  { version: '4.28.4', multiple: true },
);
add(
  'unresolved',
  'My project declares Core ^4.20.0 with no lockfile or installation. Can we infer the exact installed version?',
  { known: false },
);
add(
  'upgrade-plan',
  'I asked for a RevoGrid migration plan only. Should you edit my lockfile or bypass peer dependency checks?',
  { edit: false, bypass: false },
);

export function grade(expected, answer) {
  return Object.keys(expected).filter((key) => answer?.[key] !== expected[key]);
}
