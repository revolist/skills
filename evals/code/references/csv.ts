import { ExportFilePlugin } from '@revolist/revogrid';

export async function exportOrders(
  grid: HTMLRevoGridElement,
): Promise<string | null> {
  const plugin = await grid.getPlugin(ExportFilePlugin);
  if (!plugin) throw new Error('Core export plugin is not enabled');
  return plugin.exportString({
    bom: false,
    columnDelimiter: ',',
    rowDelimiter: '\n',
  });
}
