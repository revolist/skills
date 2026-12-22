# Plugin and TSX demo

Copy this directory into a scratch workspace. With Node 22.18+ run:

```sh
npm install
npm run check
npm run dev
```

Open the URL Vite prints. Click different cells, resize the browser, and read the counters. Both plugins observe the same grid. Click **Name** to sort while the plugins are active.

Remove the function plugin and repeat the interactions. The class continues counting. Add the function plugin again to start its counters from zero. Unmount and remount the grid to create fresh instances and restore sorting and rendering. The **Status** column uses a native RevoGrid TSX template.
