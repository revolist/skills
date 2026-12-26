'use client';
import dynamic from 'next/dynamic';
const Grid = dynamic(() => import('./Client'), { ssr: false });
export default function Orders() {
  return (
    <>
      <h1>Order queue</h1>
      <Grid />
    </>
  );
}
