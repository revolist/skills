import { useEffect, useState, type ComponentType } from 'react';

export function App() {
  const [Grid, setGrid] = useState<ComponentType | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    import('./GridView').then(
      ({ GridView }) => {
        if (active) setGrid(() => GridView);
      },
      () => {
        if (active) setFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  return (
    <main>
      <h1>RevoGrid orders</h1>
      <button onClick={() => setShowGrid((value) => !value)}>
        {showGrid ? 'Unmount grid' : 'Remount grid'}
      </button>
      {showGrid && (
        <section aria-label="Orders" style={{ minHeight: 320 }}>
          {failed ? (
            <p role="alert">Could not load the grid</p>
          ) : Grid ? (
            <Grid />
          ) : (
            <p role="status">Loading orders</p>
          )}
        </section>
      )}
    </main>
  );
}
