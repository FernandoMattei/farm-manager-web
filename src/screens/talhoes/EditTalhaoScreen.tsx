import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { TextInput, Button, Snackbar } from 'react-native-paper';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FazendasStackParamList } from '../../navigation/types';
import { talhaoService } from '../../services/talhaoService';
import { useAuth } from '../../contexts/AuthContext';
import { Talhao } from '../../types';
import { getErrorMessage } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

type NavigationProp = NativeStackNavigationProp<FazendasStackParamList, 'EditTalhao'>;
type RoutePropType = RouteProp<FazendasStackParamList, 'EditTalhao'>;

const EditTalhaoScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RoutePropType>();
  const { talhaoId } = route.params;
  const { user } = useAuth();
  const [talhao, setTalhao] = useState<Talhao | null>(null);
  const [name, setName] = useState('');
  const [areaHa, setAreaHa] = useState('');
  const [gpsPoint, setGpsPoint] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadTalhao();
  }, [talhaoId]);

  const loadTalhao = async () => {
    try {
      const data = await talhaoService.getTalhao(talhaoId);
      setTalhao(data);
      setName(data.name);
      setAreaHa(data.area_ha.toString());
      setGpsPoint(data.gpsPoint || '');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!name || !areaHa) {
      setError('Preencha pelo menos nome e área');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      await talhaoService.updateTalhao(talhaoId, {
        name,
        area_ha: parseFloat(areaHa),
        gpsPoint: gpsPoint || undefined,
      });
      setSuccess('Talhão atualizado!');
      setTimeout(() => navigation.goBack(), 1000);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = () => {
    if (user?.role !== 'admin') {
      setError('Apenas administradores podem excluir');
      return;
    }

    Alert.alert('Confirmar Exclusao', 'Tem certeza que deseja excluir este talhao?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: confirmDelete },
    ]);
  };

  const confirmDelete = async () => {
    setSubmitting(true);
    try {
      await talhaoService.deleteTalhao(talhaoId);
      navigation.goBack();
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
        <TextInput 
          label="Nome do Talhão *" 
          value={name} 
          onChangeText={setName} 
          mode="outlined" 
          style={styles.input} 
          outlineColor="#4CAF50" 
          activeOutlineColor="#4CAF50" 
        />
        <TextInput 
          label="Área (hectares) *" 
          value={areaHa} 
          onChangeText={setAreaHa} 
          mode="outlined" 
          keyboardType="decimal-pad" 
          style={styles.input} 
          outlineColor="#4CAF50" 
          activeOutlineColor="#4CAF50" 
        />
        <TextInput 
          label="Ponto de GPS (opcional)" 
          value={gpsPoint} 
          onChangeText={setGpsPoint} 
          mode="outlined" 
          style={styles.input} 
          outlineColor="#4CAF50" 
          activeOutlineColor="#4CAF50"
          placeholder="-23.5505, -46.6333"
        />
        <Button 
          mode="contained" 
          onPress={handleSubmit} 
          loading={submitting} 
          disabled={submitting} 
          style={styles.button} 
          buttonColor="#4CAF50"
        >
          Salvar Alterações
        </Button>
        {user?.role === 'admin' && (
          <Button 
            mode="outlined" 
            onPress={handleDelete} 
            disabled={submitting} 
            style={styles.deleteButton} 
            textColor="#F44336"
          >
            Excluir Talhão
          </Button>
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

export default EditTalhaoScreen;
