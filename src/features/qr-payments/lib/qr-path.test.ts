import { qrPath } from './qr-path';

describe('qrPath', () => {
  it('draws a square code with its three finder patterns', () => {
    const { size, d } = qrPath('https://order.example.np/t/abc123');
    expect(size).toBeGreaterThanOrEqual(21);
    expect((size - 17) % 4).toBe(0);
    expect(d).toContain('M0 0h1v1h-1z');
    expect(d).toContain(`M${size - 1} 0h1v1h-1z`);
    expect(d).toContain(`M0 ${size - 1}h1v1h-1z`);
  });
});
