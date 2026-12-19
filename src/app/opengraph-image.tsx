import { ImageResponse } from 'next/og';
export const alt = 'Ganga3D — Ideas. Made real.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        background: '#191d1b',
        color: '#fff',
        padding: '70px 80px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', fontSize: 42 }}>Ganga3D</div>
      <div
        style={{
          display: 'flex',
          fontSize: 78,
          letterSpacing: -3,
          lineHeight: 1.05,
          maxWidth: 900,
        }}
      >
        Good ideas deserve to take shape.
      </div>
      <div style={{ display: 'flex', fontSize: 24, color: '#c0cbb8' }}>
        3D printing · Printers · Materials — Ludhiana, India
      </div>
    </div>,
    size,
  );
}
