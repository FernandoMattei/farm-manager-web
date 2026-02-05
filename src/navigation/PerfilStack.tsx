import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PerfilStackParamList } from './types';
import PerfilScreen from '../screens/perfil/PerfilScreen';

const Stack = createNativeStackNavigator<PerfilStackParamList>();

const PerfilStack: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#4CAF50' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Stack.Screen
        name="PerfilMain"
        component={PerfilScreen}
        options={{ title: 'Perfil' }}
      />
    </Stack.Navigator>
  );
};

export default PerfilStack;
