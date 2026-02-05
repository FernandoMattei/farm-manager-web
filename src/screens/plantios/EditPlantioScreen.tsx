import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { TextInput, Button, Snackbar, RadioButton, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { plantioService } from '../../services/plantioService';
import { useData } from '../../contexts/DataContext';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { FazendasStackParamList } from '../../navigation/types';
import { format } from 'date-fns';
import LoadingSpinner from '../../components/LoadingSpinner';

type EditPlantioScreenNavigationProp = NativeStackNavigationProp<FazendasStackParamList, 'EditPlantio'>;
type EditPlantioScreenRouteProp = RouteProp<FazendasStackParamList, 'EditPlantio'>;

interface EditPlantioScreenProps {
  navigation: EditPlantioScreenNavigationProp;
  route: EditPlantioScreenRouteProp;
}

const EditPlantioScreen: React.FC<EditPlantioScreenProps> = ({ navigation, route }) => {
  const { plantioId } = route.params;
  const { triggerRefresh } = useData();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState('');
  const [cultura, setCultura] = useState<'soja' | 'milho'>('soja');
  const [cultivar, setCultivar] = useState('');
  const [populacao, setPopulacao] = useState('');
  const [espacamento, setEspacamento] = useState('');
  const [aduboKgHa, setAduboKgHa] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadPlantio();
  }, [plantioId]);

  const loadPlantio = async () => {
    try {
      const plantio = await plantioService.getPlantio(plantioId);
      setData(format(new Date(plantio.data), 'yyyy-MM-dd'));
      setCultura(plantio.cultura);
      setCultivar(plantio.cultivar);
      setPopulacao(plantio.populacao.toString());
      setEspacamento(plantio.espacamento.toString());
      setAduboKgHa(plantio.aduboKgHa ? plantio.aduboKgHa.toString() : '');
    } catch (error: any) {
      console.error('Erro ao carregar plantio:', error);
      setError('Erro ao carregar plantio');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!data || !cultivar || !populacao || !espacamento) {
      setError('Preencha todos os campos obrigatórios');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const dataISO = new Date(data + 'T12:00:00.000Z').toISOString();
      
      await plantioService.updatePlantio(plantioId, {
        data: dataISO,
        cultura,
        cultivar,
        populacao: parseInt(populacao),
        espacamento,
        aduboKgHa: aduboKgHa ? parseFloat(aduboKgHa) : undefined,
      });
      setSuccess('Plantio atualizado com sucesso!');
      triggerRefresh();
      setTimeout(() => navigation.goBack(), 1500);
    } catch (error: any) {
      console.error('Erro ao atualizar plantio:', error);
      setError(error.response?.data?.message || error.message || 'Erro ao atualizar plantio');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Confirmar Exclusão',
      'Deseja realmente excluir este plantio?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: confirmDelete },
      ]
    );
  };

  const confirmDelete = async () => {
    setSaving(true);
    try {
      await plantioService.deletePlantio(plantioId);
      triggerRefresh();
      navigation.goBack();
    } catch (error: any) {
      setError('Erro ao excluir plantio');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.label}>Cultura *</Text>
          <RadioButton.Group onValueChange={value => setCultura(value as 'soja' | 'milho')} value={cultura}>
            <View style={styles.radioContainer}>
              <RadioButton.Item label="Soja" value="soja" />
              <RadioButton.Item label="Milho" value="milho" />
            </View>
          </RadioButton.Group>
          
          <TextInput
            label="Data (AAAA-MM-DD)"
            value={data}
            onChangeText={setData}
            mode="outlined"
            placeholder="2024-01-15"
            style={styles.input}
            outlineColor="#4CAF50"
            activeOutlineColor="#4CAF50"
            disabled={saving}
          />
          <TextInput
            label="Cultivar *"
            value={cultivar}
            onChangeText={setCultivar}
            mode="outlined"
            style={styles.input}
            outlineColor="#4CAF50"
            activeOutlineColor="#4CAF50"
            placeholder="BRS 1010 IPRO"
            disabled={saving}
          />
          <TextInput
            label="População (plantas/ha) *"
            value={populacao}
            onChangeText={setPopulacao}
            mode="outlined"
            keyboardType="numeric"
            style={styles.input}
            outlineColor="#4CAF50"
            activeOutlineColor="#4CAF50"
            placeholder="300000"
            disabled={saving}
          />
          <TextInput
            label="Espaçamento *"
            value={espacamento}
            onChangeText={setEspacamento}
            mode="outlined"
            keyboardType="decimal-pad"
            style={styles.input}
            outlineColor="#4CAF50"
            activeOutlineColor="#4CAF50"
            placeholder="0.5"
            disabled={saving}
          />
          <TextInput
            label="Adubo (kg/ha) - Opcional"
            value={aduboKgHa}
            onChangeText={setAduboKgHa}
            mode="outlined"
            keyboardType="decimal-pad"
            style={styles.input}
            outlineColor="#4CAF50"
            activeOutlineColor="#4CAF50"
            placeholder="350"
            disabled={saving}
          />
          <Button mode="contained" onPress={handleSave} loading={saving} disabled={saving} style={styles.button} buttonColor="#4CAF50">
            Salvar Alterações
          </Button>
          <Button mode="outlined" onPress={handleDelete} disabled={saving} style={styles.deleteButton} textColor="#F44336">
            Excluir Plantio
          </Button>
        </ScrollView>
        <Snackbar visible={!!error} onDismiss={() => setError('')} duration={4000}>{error}</Snackbar>
        <Snackbar visible={!!success} onDismiss={() => setSuccess('')} duration={1500}>{success}</Snackbar>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1 },
  content: { padding: 16 },
  input: { marginBottom: 16, backgroundColor: '#fff' },
  button: { marginTop: 8, paddingVertical: 8 },
  deleteButton: { marginTop: 16, paddingVertical: 8, borderColor: '#F44336' },
  label: { fontSize: 14, color: '#666', marginBottom: 8, marginTop: 8 },
  radioContainer: { marginBottom: 16 },
});

export default EditPlantioScreen;
