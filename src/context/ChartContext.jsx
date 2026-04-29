import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const ChartContext = createContext(null);

const defaultData = {
  columns: [
    { key: 'label', label: 'Label', index: 0 },
    { key: 'value', label: 'Value', index: 1 }
  ],
  rows: [
    { label: 'Apple', value: 30 },
    { label: 'Banana', value: 45 },
    { label: 'Cherry', value: 25 },
    { label: 'Date', value: 60 },
    { label: 'Elderberry', value: 35 }
  ]
};

export function ChartProvider({ children }) {
  const [chartType, setChartType] = useLocalStorage('chartType', 'bar');
  const [data, setData] = useLocalStorage('chartData', defaultData);
  const [chartTitle, setChartTitle] = useLocalStorage('chartTitle', 'My Chart');
  const [roughOptions, setRoughOptions] = useLocalStorage('roughOptions', {
    roughness: 0.5,
    bowing: 1
  });

  const updateChartType = useCallback((type) => {
    setChartType(type);
  }, [setChartType]);

  const updateData = useCallback((newData) => {
    setData(newData);
  }, [setData]);

  const updateChartTitle = useCallback((title) => {
    setChartTitle(title);
  }, [setChartTitle]);

  const updateRoughOptions = useCallback((options) => {
    setRoughOptions(prev => ({ ...prev, ...options }));
  }, [setRoughOptions]);

  const resetData = useCallback(() => {
    setData(defaultData);
  }, [setData]);

  const value = useMemo(() => ({
    chartType,
    data,
    chartTitle,
    roughOptions,
    updateChartType,
    updateData,
    updateChartTitle,
    updateRoughOptions,
    resetData,
    setChartType
  }), [
    chartType,
    data,
    chartTitle,
    roughOptions,
    updateChartType,
    updateData,
    updateChartTitle,
    updateRoughOptions,
    resetData,
    setChartType
  ]);

  return (
    <ChartContext.Provider value={value}>
      {children}
    </ChartContext.Provider>
  );
}

export function useChart() {
  const context = useContext(ChartContext);
  if (!context) {
    throw new Error('useChart must be used within a ChartProvider');
  }
  return context;
}
