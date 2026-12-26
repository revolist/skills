<script setup lang="ts">
import { onBeforeUnmount } from 'vue';
import { VGrid } from '@revolist/vue3-datagrid';
import { HistoryPlugin } from '@revolist/revogrid-pro';
const source = Array.from({ length: 120 }, (_, i) => ({
  id: 'TX-' + (i + 1),
  amount: i + 1,
}));
const columns = [{ prop: 'id', readonly: true }, { prop: 'amount' }];
const plugins = [HistoryPlugin];

let grid: HTMLRevoGridElement | undefined;
function check(
  e: CustomEvent<HTMLRevoGridElementEventMap['beforegrideditresolve']>,
) {
  for (const patch of Object.values(e.detail.data)) {
    if (!('amount' in patch)) continue;
    const n = Number(patch.amount);
    if (!Number.isInteger(n) || !n) e.preventDefault();
  }
}
function attach(event: Event) {
  grid?.removeEventListener('beforegrideditresolve', check);
  grid = event.target as HTMLRevoGridElement;
  grid.addEventListener('beforegrideditresolve', check);
}
onBeforeUnmount(() =>
  grid?.removeEventListener('beforegrideditresolve', check),
);
</script>
<template>
  <div>
    <VGrid
      @aftergridinit="attach"
      style="height: 360px"
      :source="source"
      :columns="columns"
      :plugins="plugins"
    />
  </div>
</template>
