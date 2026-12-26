import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Inventory } from './Inventory';

function Host() {
  const [count, render] = useState(0);
  return (
    <main style={{ width: 720 }}>
      <button onClick={() => render(count + 1)}>Refresh {count}</button>
      <Inventory />
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<Host />);
