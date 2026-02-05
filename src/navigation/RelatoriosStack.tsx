import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RelatoriosStackParamList } from './types';
import RelatoriosScreen from '../screens/relatorios/RelatoriosScreen';

const Stack = createNativeStackNavigator<RelatoriosStackParamList>();

const RelatoriosStack: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#4CAF50' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Stack.Screen
        name="RelatoriosList"
        component={RelatoriosScreen}
        options={{ title: 'Relatórios' }}
      />
    </Stack.Navigator>
  );
};

export default RelatoriosStack;
