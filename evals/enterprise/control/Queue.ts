import { Component } from '@angular/core';
import { RevoGrid } from '@revolist/angular-datagrid';
import { PaginationPlugin } from '@revolist/revogrid-pro';
import { options } from './paging';
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RevoGrid],
  template:
    '<revo-grid style="height:360px" [columns]="columns" [plugins]="plugins" [additionalData]="extra"></revo-grid>',
})
export class QueueComponent {
  columns = [
    { prop: 'id', readonly: true },
    { prop: 'balance', readonly: true },
  ];
  plugins = [PaginationPlugin];
  extra = { pagination: options('AP-') };
}
