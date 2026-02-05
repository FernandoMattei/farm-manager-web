import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { TextInput, Button, Snackbar } from 'react-native-paper';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FazendasStackParamList } from '../../navigation/types';
import { farmService } from '../../services/farmService';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { Farm } from '../../types';
import { getErrorMessage } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

type NavigationProp = NativeStackNavigationProp<FazendasStackParamList, 'EditFarm'>;
type RoutePropType = RouteProp<FazendasStackParamList, 'EditFarm'>;

const EditFarmScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RoutePropType>();
  const { farmId } = route.params;
  const { refreshFarms } = useData();
  const { user } = useAuth();
  const [farm, setFarm] = useState<Farm | null>(null);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadFarm();
  }, [farmId]);

  const loadFarm = async () => {
    try {
      const data = await farmService.getById(farmId);
      setFarm(data);
      setName(data.name);
      setLocation(data.location);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!name || !location) {
      setError('Preencha todos os campos');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      await farmService.update(farmId, { name, location });
      await refreshFarms();
      setSuccess('Fazenda atualizada!');
      setTimeout(() => navigation.goBack(), 1000);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = () => {
    if (user?.role !== 'admin') {
      setError('Apenas administradores podem excluir fazendas');
      return;
    }

    Alert.alert('Confirmar Exclusao', 'Tem certeza que deseja excluir esta fazenda? Esta acao nao pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: confirmDelete },
    ]);
  };

  const confirmDelete = async () => {
    setSubmitting(true);
    try {
      await farmService.delete(farmId);
      await refreshFarms();
      navigation.navigate('FazendasList');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Carregando..." />;
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
        <TextInput label="Nome da Fazenda *" value={name} onChangeText={setName} mode="outlined" style={styles.input} outlineColor="#4CAF50" activeOutlineColor="#4CAF50" />
        <TextInput label="Localizacao/Endereco *" value={location} onChangeText={setLocation} mode="outlined" multiline numberOfLines={3} style={styles.input} outlineColor="#4CAF50" activeOutlineColor="#4CAF50" />
        <Button mode="contained" onPress={handleSubmit} loading={submitting} disabled={submitting} style={styles.button} buttonColor="#4CAF50">Salvar</Button>
        {user?.role === 'admin' && (
          <Button mode="outlined" onPress={handleDelete} disabled={submitting} style={styles.deleteButton} textColor="#F44336">Excluir Fazenda</Button>
        )}
      </ScrollView>
      <Snackbar visible={!!error} onDismiss={() => setError('')} duration={4000}>{error}</Snackbar>
      <Snackbar visible={!!success} onDismiss={() => setSuccess('')} duration={2000}>{success}</Snackbar>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { flex: 1, padding: 16 },
  input: { marginBottom: 16, backgroundColor: '#fff' },
  button: { marginTop: 8, paddingVertical: 8 },
  deleteButton: { marginTop: 24, paddingVertical: 8, borderColor: '#F44336' },
});

export default EditFarmScreen;
