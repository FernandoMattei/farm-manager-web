import React, { createContext, useState, useContext, ReactNode } from 'react';
import { Farm, Talhao } from '../types';

interface DataContextData {
  selectedFarm: Farm | null;
  setSelectedFarm: (farm: Farm | null) => void;
  selectedTalhao: Talhao | null;
  setSelectedTalhao: (talhao: Talhao | null) => void;
  refreshTrigger: number;
  triggerRefresh: () => void;
}

const DataContext = createContext<DataContextData>({} as DataContextData);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [selectedTalhao, setSelectedTalhao] = useState<Talhao | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const triggerRefresh = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <DataContext.Provider
      value={{
        selectedFarm,
        setSelectedFarm,
        selectedTalhao,
        setSelectedTalhao,
        refreshTrigger,
        triggerRefresh,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
