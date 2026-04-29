import { describe, it, expect } from 'vitest';
import { parseCSV, validateData, getNumericColumns } from '../utils/dataParser';

describe('dataParser', () => {
  describe('parseCSV', () => {
    it('parses simple CSV data', async () => {
      const csvContent = 'Name,Value\nApple,30\nBanana,45';
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const file = new File([blob], 'test.csv');

      const result = await parseCSV(file);

      expect(result.columns).toHaveLength(2);
      expect(result.columns[0].key).toBe('Name');
      expect(result.columns[1].key).toBe('Value');
      expect(result.rows).toHaveLength(2);
      expect(result.rows[0].Name).toBe('Apple');
      // CSV values are kept as strings, parsed to number when used
      expect(result.rows[0].Value).toBe('30');
    });

    it('handles empty values', async () => {
      const csvContent = 'Name,Value\nApple,30\n,45';
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const file = new File([blob], 'test.csv');

      const result = await parseCSV(file);

      // Rows with empty label are filtered
      expect(result.rows.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('validateData', () => {
    it('validates correct data', () => {
      const data = {
        columns: [{ key: 'name', label: 'Name' }],
        rows: [{ name: 'Test' }]
      };

      const result = validateData(data);

      expect(result.valid).toBe(true);
    });

    it('rejects empty data', () => {
      const result = validateData(null);

      expect(result.valid).toBe(false);
    });

    it('rejects empty rows', () => {
      const data = {
        columns: [{ key: 'name', label: 'Name' }],
        rows: []
      };

      const result = validateData(data);

      expect(result.valid).toBe(false);
    });
  });

  describe('getNumericColumns', () => {
    it('identifies numeric columns', () => {
      const data = {
        columns: [
          { key: 'name', label: 'Name', index: 0 },
          { key: 'value', label: 'Value', index: 1 }
        ],
        rows: [
          { name: 'Apple', value: 30 },
          { name: 'Banana', value: 45 }
        ]
      };

      const numericCols = getNumericColumns(data);

      expect(numericCols).toHaveLength(1);
      expect(numericCols[0].key).toBe('value');
    });
  });
});
