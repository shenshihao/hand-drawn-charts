import { useMemo } from 'react';
import { useChart } from '../context/ChartContext';

export function useChartData() {
  const { data, updateData } = useChart();

  const numericColumns = useMemo(() => {
    if (!data || !data.columns || !data.rows || data.rows.length === 0) {
      return [];
    }

    return data.columns.filter(col => {
      const firstRow = data.rows[0];
      if (!firstRow) return false;
      const value = firstRow[col.key];
      return typeof value === 'number' || (!isNaN(parseFloat(value)) && String(value).trim() !== '');
    });
  }, [data]);

  const labelColumn = useMemo(() => {
    if (!data || !data.columns) return null;
    return data.columns.find(col => {
      const firstRow = data.rows[0];
      if (!firstRow) return false;
      const value = firstRow[col.key];
      return typeof value === 'string' && isNaN(parseFloat(value));
    }) || data.columns[0];
  }, [data]);

  const valueColumn = useMemo(() => {
    if (!data || !data.columns) return null;
    return numericColumns[0] || data.columns[data.columns.length - 1];
  }, [data, numericColumns]);

  const chartData = useMemo(() => {
    if (!data || !data.rows) return [];

    return data.rows.map(row => ({
      label: labelColumn ? String(row[labelColumn.key] || '') : '',
      value: valueColumn ? (typeof row[valueColumn.key] === 'number'
        ? row[valueColumn.key]
        : parseFloat(row[valueColumn.key]) || 0) : 0
    })).filter(item => item.label !== '');
  }, [data, labelColumn, valueColumn]);

  const addRow = (row) => {
    const newRows = [...(data.rows || []), row];
    updateData({ ...data, rows: newRows });
  };

  const updateRow = (index, row) => {
    const newRows = [...(data.rows || [])];
    newRows[index] = row;
    updateData({ ...data, rows: newRows });
  };

  const deleteRow = (index) => {
    const newRows = (data.rows || []).filter((_, i) => i !== index);
    updateData({ ...data, rows: newRows });
  };

  const updateChartData = (chartDataArray) => {
    if (!chartDataArray || !Array.isArray(chartDataArray)) return;

    const newRows = chartDataArray.map(item => ({
      label: item.label,
      value: item.value
    }));

    updateData({
      ...data,
      rows: newRows
    });
  };

  return {
    data,
    chartData,
    labelColumn,
    valueColumn,
    numericColumns,
    addRow,
    updateRow,
    deleteRow,
    updateData,
    updateChartData
  };
}
