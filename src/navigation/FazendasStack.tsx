import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { FazendasStackParamList } from './types';
import FazendasListScreen from '../screens/fazendas/FazendasListScreen';
import FarmFormScreen from '../screens/fazendas/FarmFormScreen';
import FazendaDetailScreen from '../screens/fazendas/FazendaDetailScreen';
import TalhaoFormScreen from '../screens/talhoes/TalhaoFormScreen';
import TalhaoDetailScreen from '../screens/talhoes/TalhaoDetailScreen';
import EditTalhaoScreen from '../screens/talhoes/EditTalhaoScreen';
import PlantioFormScreen from '../screens/plantios/PlantioFormScreen';
import EditPlantioScreen from '../screens/plantios/EditPlantioScreen';
import AplicacaoFormScreen from '../screens/aplicacoes/AplicacaoFormScreen';
import EditAplicacaoScreen from '../screens/aplicacoes/EditAplicacaoScreen';
import DuplicateAplicacaoScreen from '../screens/aplicacoes/DuplicateAplicacaoScreen';

const Stack = createNativeStackNavigator<FazendasStackParamList>();

const FazendasStack: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#4CAF50' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Stack.Screen
        name="FazendasList"
        component={FazendasListScreen}
        options={{ title: 'Fazendas' }}
      />
      <Stack.Screen
        name="FarmForm"
        component={FarmFormScreen}
        options={{ title: 'Fazenda' }}
      />
      <Stack.Screen
        name="FazendaDetail"
        component={FazendaDetailScreen}
        options={{ title: 'Detalhes da Fazenda' }}
      />
      <Stack.Screen
        name="TalhaoForm"
        component={TalhaoFormScreen}
        options={{ title: 'Talhão' }}
      />
      <Stack.Screen
        name="TalhaoDetail"
        component={TalhaoDetailScreen}
        options={{ title: 'Detalhes do Talhão' }}
      />
      <Stack.Screen
        name="EditTalhao"
        component={EditTalhaoScreen}
        options={{ title: 'Editar Talhão' }}
      />
      <Stack.Screen
        name="PlantioForm"
        component={PlantioFormScreen}
        options={{ title: 'Novo Plantio' }}
      />
      <Stack.Screen
        name="EditPlantio"
        component={EditPlantioScreen}
        options={{ title: 'Editar Plantio' }}
      />
      <Stack.Screen
        name="AplicacaoForm"
        component={AplicacaoFormScreen}
        options={{ title: 'Nova Aplicação' }}
      />
      <Stack.Screen
        name="EditAplicacao"
        component={EditAplicacaoScreen}
        options={{ title: 'Editar Aplicação' }}
      />
      <Stack.Screen
        name="DuplicateAplicacao"
        component={DuplicateAplicacaoScreen}
        options={{ title: 'Copiar Aplicação' }}
      />
    </Stack.Navigator>
  );
};

export default FazendasStack;
