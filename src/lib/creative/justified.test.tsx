import { describe, expect, it } from 'vitest';
import { justifiedRows } from './justified';
describe('justified creative rows', () => {
  it('preserves order and ratios within rows without exceeding the available width', () => {
    for (const width of [280, 350, 720, 1310]) {
      const items = [0.65, 1.5, 1, 2.4, 0.8, 1.7, 1, 1.3, 0.75].map((aspect, index) => ({ id: String(index), aspect }));
      const rows = justifiedRows(items, width, width < 400 ? 120 : 205, 12);
      expect(rows.flatMap(row => row.items.map(item => item.id))).toEqual(items.map(item => item.id));
      for (const row of rows) {
        const used = row.items.reduce((sum, item) => sum + row.height * item.aspect, 0) + (row.items.length - 1) * 12;
        expect(used).toBeLessThanOrEqual(width + 0.01);
        if (row.complete) expect(used).toBeCloseTo(width, 4);
      }
    }
  });
  it('does not stretch a short final row or a single portrait', () => {
    const [row] = justifiedRows([{id:'portrait',aspect:0.6}], 1200, 205, 16);
    expect(row.complete).toBe(false);
    expect(row.height).toBe(205);
  });
});
