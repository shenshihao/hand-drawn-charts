import { describe, it, expect } from 'vitest';
import {
  defaultRoughOptions,
  createRoughOptions,
  createBarStyle,
  createLineStyle,
  createPieStyle,
  getChartColor,
  colors
} from '../utils/roughStyle';

describe('roughStyle', () => {
  describe('defaultRoughOptions', () => {
    it('has correct default values', () => {
      expect(defaultRoughOptions.roughness).toBe(0.5);
      expect(defaultRoughOptions.bowing).toBe(1);
      expect(defaultRoughOptions.stroke).toBe('#333333');
      expect(defaultRoughOptions.fill).toBe('#f5f5f5');
    });
  });

  describe('createRoughOptions', () => {
    it('merges overrides correctly', () => {
      const options = createRoughOptions({
        roughness: 1.5,
        stroke: '#ff0000'
      });

      expect(options.roughness).toBe(1.5);
      expect(options.stroke).toBe('#ff0000');
      expect(options.bowing).toBe(1);
    });
  });

  describe('createBarStyle', () => {
    it('creates bar style with fill color', () => {
      const style = createBarStyle('#ff0000');

      expect(style.fill).toBe('#ff0000');
      expect(style.fillStyle).toBe('hachure');
    });
  });

  describe('createLineStyle', () => {
    it('creates line style with stroke color', () => {
      const style = createLineStyle('#00ff00');

      expect(style.stroke).toBe('#00ff00');
      expect(style.strokeWidth).toBe(2.5);
    });
  });

  describe('createPieStyle', () => {
    it('creates pie style with fill color', () => {
      const style = createPieStyle('#0000ff');

      expect(style.fill).toBe('#0000ff');
      expect(style.fillStyle).toBe('solid');
    });
  });

  describe('getChartColor', () => {
    it('returns colors from chartColors array', () => {
      expect(getChartColor(0)).toBe(colors.chartColors[0]);
      expect(getChartColor(1)).toBe(colors.chartColors[1]);
    });

    it('wraps around when index exceeds array length', () => {
      const color8 = getChartColor(8);
      const color0 = getChartColor(0);

      expect(color8).toBe(color0);
    });
  });
});
