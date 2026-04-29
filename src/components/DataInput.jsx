import { useState } from 'react';
import { useChart } from '../context/ChartContext';
import { useChartData } from '../hooks/useChartData';

export default function DataInput() {
  const { updateData } = useChart();
  const { data, addRow, updateRow, deleteRow } = useChartData();

  const [newRow, setNewRow] = useState({ label: '', value: '' });

  const handleAddRow = () => {
    if (!newRow.label.trim() && !newRow.value) return;

    const row = {
      ...data,
      rows: [...(data.rows || []), {
        [data.columns[0]?.key || 'label']: newRow.label,
        [data.columns[1]?.key || 'value']: parseFloat(newRow.value) || 0
      }]
    };

    updateData(row);
    setNewRow({ label: '', value: '' });
  };

  const handleDeleteRow = (index) => {
    const newRows = (data.rows || []).filter((_, i) => i !== index);
    updateData({ ...data, rows: newRows });
  };

  const handleUpdateCell = (index, key, value) => {
    const newRows = [...(data.rows || [])];
    newRows[index] = { ...newRows[index], [key]: key === 'value' ? parseFloat(value) || 0 : value };
    updateData({ ...data, rows: newRows });
  };

  const labelKey = data?.columns?.[0]?.key || 'label';
  const valueKey = data?.columns?.[1]?.key || 'value';

  return (
    <div style={{ padding: '16px' }}>
      <h3 style={{
        margin: '0 0 12px 0',
        fontSize: '14px',
        fontWeight: 'bold',
        color: '#333'
      }}>
        数据录入
      </h3>

      {/* Existing data rows */}
      <div style={{ marginBottom: '16px', maxHeight: '200px', overflowY: 'auto' }}>
        {(data?.rows || []).map((row, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              gap: '8px',
              marginBottom: '8px',
              alignItems: 'center'
            }}
          >
            <input
              type="text"
              value={row[labelKey] || ''}
              onChange={(e) => handleUpdateCell(index, labelKey, e.target.value)}
              placeholder="标签"
              style={{
                flex: 1,
                padding: '8px',
                border: '1px solid #e0e0e0',
                borderRadius: '4px',
                fontSize: '12px'
              }}
            />
            <input
              type="number"
              value={row[valueKey] || ''}
              onChange={(e) => handleUpdateCell(index, valueKey, e.target.value)}
              placeholder="值"
              style={{
                width: '80px',
                padding: '8px',
                border: '1px solid #e0e0e0',
                borderRadius: '4px',
                fontSize: '12px'
              }}
            />
            <button
              onClick={() => handleDeleteRow(index)}
              style={{
                padding: '8px',
                background: '#fee',
                border: '1px solid #fcc',
                borderRadius: '4px',
                cursor: 'pointer',
                color: '#c00'
              }}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {/* Add new row */}
      <div style={{
        display: 'flex',
        gap: '8px',
        padding: '12px',
        background: '#f5f5f5',
        borderRadius: '8px'
      }}>
        <input
          type="text"
          value={newRow.label}
          onChange={(e) => setNewRow({ ...newRow, label: e.target.value })}
          placeholder="新标签"
          style={{
            flex: 1,
            padding: '8px',
            border: '1px solid #e0e0e0',
            borderRadius: '4px',
            fontSize: '12px'
          }}
        />
        <input
          type="number"
          value={newRow.value}
          onChange={(e) => setNewRow({ ...newRow, value: e.target.value })}
          placeholder="数值"
          style={{
            width: '80px',
            padding: '8px',
            border: '1px solid #e0e0e0',
            borderRadius: '4px',
            fontSize: '12px'
          }}
        />
        <button
          onClick={handleAddRow}
          style={{
            padding: '8px 16px',
            background: '#6366f1',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: 'bold'
          }}
        >
          添加
        </button>
      </div>
    </div>
  );
}
