import * as XLSX from 'xlsx';

export function parseExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

        resolve(transformToColumns(jsonData));
      } catch (error) {
        reject(new Error(`Failed to parse Excel file: ${error.message}`));
      }
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
}

export function parseCSV(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const lines = text.split(/\r?\n/).filter(line => line.trim());
        const data = lines.map(line => {
          const values = [];
          let current = '';
          let inQuotes = false;

          for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
              inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
              values.push(current.trim());
              current = '';
            } else {
              current += char;
            }
          }
          values.push(current.trim());
          return values;
        });

        resolve(transformToColumns(data));
      } catch (error) {
        reject(new Error(`Failed to parse CSV file: ${error.message}`));
      }
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

function transformToColumns(data) {
  if (!data || data.length === 0) {
    return { columns: [], rows: [] };
  }

  const headers = data[0] || [];
  const rows = data.slice(1).filter(row => row.some(cell => cell !== ''));

  const columns = headers.map((header, index) => ({
    key: String(header) || `Column ${index + 1}`,
    label: String(header) || `Column ${index + 1}`,
    index
  }));

  const formattedRows = rows.map(row => {
    const obj = {};
    columns.forEach((col, idx) => {
      let value = row[idx] ?? '';
      if (typeof value === 'number' && !isNaN(value)) {
        // Keep as number
      } else {
        value = String(value);
      }
      obj[col.key] = value;
    });
    return obj;
  });

  return { columns, rows: formattedRows };
}

export function validateData(data) {
  if (!data || !Array.isArray(data.rows) || data.rows.length === 0) {
    return { valid: false, error: 'No data provided' };
  }

  if (!data.columns || data.columns.length === 0) {
    return { valid: false, error: 'No columns found' };
  }

  return { valid: true };
}

export function getNumericColumns(data) {
  if (!data || !data.columns) return [];

  return data.columns.filter(col => {
    const firstRow = data.rows[0];
    if (!firstRow) return false;
    const value = firstRow[col.key];
    return typeof value === 'number' || !isNaN(parseFloat(value));
  });
}
