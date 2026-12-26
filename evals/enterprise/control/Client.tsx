import { RevoGrid } from '@revolist/react-datagrid';
import { PaginationPlugin } from '@revolist/revogrid-pro';
import { options } from './paging';
const extra = { pagination: options('SO-') };
const columns = [
  { prop: 'id', readonly: true },
  { prop: 'balance', readonly: true },
];
const plugins = [PaginationPlugin];
export default function Client() {
  return (
    <RevoGrid
      style={{ height: 360 }}
      columns={columns}
      plugins={plugins}
      additionalData={extra}
    />
  );
}
