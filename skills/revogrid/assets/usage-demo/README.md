# RevoGrid usage example

Copy this directory to a scratch workspace. With Node 22.18+ run:

```sh
npm install
npx playwright install chromium
npm run check
npm test
```

The test command builds the React app, prerenders its initial HTML and runs Playwright against the production preview. To try it yourself, run `npm run build` and then `npm run preview`.

- Apply the example view, save it and reload. The first column is wider and pinned, quantities appear before status, and the grid shows open orders in descending order.
- Use the **Unmount grid** and **Remount grid** buttons to exercise a fresh mount after hydration.
- Read [the browser tests](tests/usage.spec.ts) to see how to locate a virtual row by ID, commit and cancel keyboard edits, and validate both accepted and rejected paste ranges.

The page prerenders a React shell and mounts the real grid in the browser. The example persists view preferences locally. It keeps cell edits in memory.
