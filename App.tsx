import React from 'react';
import { Provider as PaperProvider, DefaultTheme } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/contexts/AuthContext';
import { DataProvider } from './src/contexts/DataContext';
import RootNavigator from './src/navigation/RootNavigator';
import ErrorBoundary from './src/components/ErrorBoundary';

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#4CAF50',
    accent: '#795548',
    background: '#ffffff',
    surface: '#ffffff',
    error: '#F44336',
  },
};

export default function App() {
  return (
    <ErrorBoundary>
      <PaperProvider theme={theme}>
        <AuthProvider>
          <DataProvider>
            <StatusBar style="light" />
            <RootNavigator />
          </DataProvider>
        </AuthProvider>
      </PaperProvider>
    </ErrorBoundary>
  );
}
