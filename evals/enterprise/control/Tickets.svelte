<script lang="ts">
  import { RevoGrid } from '@revolist/svelte-datagrid';
  import { PaginationPlugin } from '@revolist/revogrid-pro';
  import { options } from './paging';

  const additionalData = { pagination: options('IT-') };
  const columns = [
    { prop: 'id', readonly: true },
    { prop: 'balance', readonly: true },
  ];
  const plugins = [PaginationPlugin];
</script>

<div style="height:360px">
  <RevoGrid {columns} {plugins} {additionalData} />
</div>
