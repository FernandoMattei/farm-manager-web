import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Snackbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { farmService } from '../../services/farmService';
import { useData } from '../../contexts/DataContext';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { FazendasStackParamList } from '../../navigation/types';
import LoadingSpinner from '../../components/LoadingSpinner';

type FarmFormScreenNavigationProp = NativeStackNavigationProp<FazendasStackParamList, 'FarmForm'>;
type FarmFormScreenRouteProp = RouteProp<FazendasStackParamList, 'FarmForm'>;

interface FarmFormScreenProps {
  navigation: FarmFormScreenNavigationProp;
  route: FarmFormScreenRouteProp;
}

const FarmFormScreen: React.FC<FarmFormScreenProps> = ({ navigation, route }) => {
  const { farmId } = route.params;
  const { triggerRefresh } = useData();
  const [loading, setLoading] = useState(!!farmId);
  const [saving, setSaving] = useState(false);
  const [nome, setNome] = useState('');
  const [localizacao, setLocalizacao] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (farmId) {
      loadFarm();
    }
  }, [farmId]);

  const loadFarm = async () => {
    try {
      const farm = await farmService.getFarm(farmId!);
      setNome(farm.name);
      setLocalizacao(farm.location);
    } catch (error: any) {
      setError('Erro ao carregar fazenda');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!nome || !localizacao) {
      setError('Preencha todos os campos');
      return;
    }

    setSaving(true);
    setError('');

    try {
      if (farmId) {
        await farmService.updateFarm(farmId, { name: nome, location: localizacao });
        setSuccess('Fazenda atualizada com sucesso!');
      } else {
        const newFarm = await farmService.createFarm({ name: nome, location: localizacao });
        console.log('FarmForm: Farm created successfully:', newFarm);
        setSuccess('Fazenda criada com sucesso!');
      }
      
      // Aguarda a mensagem ser mostrada
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Trigger refresh e volta para lista
      triggerRefresh();
      navigation.goBack();
    } catch (error: any) {
      console.error('FarmForm: Error saving farm:', error);
      setError(error.message || 'Erro ao salvar fazenda');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <TextInput
            label="Nome da Fazenda"
            value={nome}
            onChangeText={setNome}
            mode="outlined"
            style={styles.input}
            outlineColor="#E0E0E0"
            activeOutlineColor="#4CAF50"
            disabled={saving}
          />

          <TextInput
            label="Localização"
            value={localizacao}
            onChangeText={setLocalizacao}
            mode="outlined"
            multiline
            numberOfLines={3}
            style={styles.input}
            outlineColor="#E0E0E0"
            activeOutlineColor="#4CAF50"
            disabled={saving}
          />

          <Button
            mode="contained"
            onPress={handleSave}
            loading={saving}
            disabled={saving}
            style={styles.button}
            buttonColor="#4CAF50"
          >
            {farmId ? 'Atualizar' : 'Criar'} Fazenda
          </Button>
        </ScrollView>

        <Snackbar visible={!!error} onDismiss={() => setError('')} duration={4000}>
          {error}
        </Snackbar>
        <Snackbar visible={!!success} onDismiss={() => setSuccess('')} duration={1500}>
          {success}
        </Snackbar>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  input: {
    marginBottom: 16,
    backgroundColor: '#fff',
  },
  button: {
    marginTop: 8,
    paddingVertical: 8,
  },
});

export default FarmFormScreen;
