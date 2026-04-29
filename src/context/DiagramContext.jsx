/**
 * Diagram Context
 * State management for hand-drawn diagram generation
 */

import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const DiagramContext = createContext(null);

const defaultSettings = {
  apiKey: '',
  groupId: '',
  aspectRatio: '16:9',
  roughness: 1.2,
  bowing: 2
};

const defaultDiagramData = {
  title: '',
  summary: '',
  sections: []
};

export function DiagramProvider({ children }) {
  const [settings, setSettings] = useLocalStorage('diagramSettings', defaultSettings);
  const [diagramData, setDiagramData] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useLocalStorage('diagramHistory', []);

  const updateSettings = useCallback((newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, [setSettings]);

  const setApiCredentials = useCallback((apiKey, groupId) => {
    updateSettings({ apiKey, groupId });
  }, [updateSettings]);

  const setAspectRatio = useCallback((aspectRatio) => {
    updateSettings({ aspectRatio });
  }, [updateSettings]);

  const setRoughness = useCallback((roughness) => {
    updateSettings({ roughness });
  }, [updateSettings]);

  const generateDiagram = useCallback((data) => {
    setDiagramData(data);
    setError(null);

    // Add to history
    setHistory(prev => [{
      id: Date.now(),
      timestamp: new Date().toISOString(),
      title: data.title,
      preview: data.summary
    }, ...prev.slice(0, 9)]);
  }, [setHistory]);

  const clearDiagram = useCallback(() => {
    setDiagramData(null);
    setError(null);
    setIsGenerating(false);
  }, []);

  const setGenerating = useCallback((generating) => {
    setIsGenerating(generating);
  }, []);

  const setErrorMessage = useCallback((errorMsg) => {
    setError(errorMsg);
    setIsGenerating(false);
  }, []);

  const value = useMemo(() => ({
    settings,
    diagramData,
    isGenerating,
    error,
    history,
    updateSettings,
    setApiCredentials,
    setAspectRatio,
    setRoughness,
    generateDiagram,
    clearDiagram,
    setGenerating,
    setError: setErrorMessage
  }), [
    settings,
    diagramData,
    isGenerating,
    error,
    history,
    updateSettings,
    setApiCredentials,
    setAspectRatio,
    setRoughness,
    generateDiagram,
    clearDiagram,
    setGenerating,
    setErrorMessage
  ]);

  return (
    <DiagramContext.Provider value={value}>
      {children}
    </DiagramContext.Provider>
  );
}

export function useDiagram() {
  const context = useContext(DiagramContext);
  if (!context) {
    throw new Error('useDiagram must be used within DiagramProvider');
  }
  return context;
}