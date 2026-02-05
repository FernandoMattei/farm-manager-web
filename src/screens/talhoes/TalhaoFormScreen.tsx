import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Snackbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { talhaoService } from '../../services/talhaoService';
import { useData } from '../../contexts/DataContext';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { FazendasStackParamList } from '../../navigation/types';
import LoadingSpinner from '../../components/LoadingSpinner';

type TalhaoFormScreenNavigationProp = NativeStackNavigationProp<FazendasStackParamList, 'TalhaoForm'>;
type TalhaoFormScreenRouteProp = RouteProp<FazendasStackParamList, 'TalhaoForm'>;

interface TalhaoFormScreenProps {
  navigation: TalhaoFormScreenNavigationProp;
  route: TalhaoFormScreenRouteProp;
}

const TalhaoFormScreen: React.FC<TalhaoFormScreenProps> = ({ navigation, route }) => {
  const { talhaoId, farmId } = route.params;
  const { triggerRefresh } = useData();
  const [loading, setLoading] = useState(!!talhaoId);
  const [saving, setSaving] = useState(false);
  const [nome, setNome] = useState('');
  const [areaHa, setAreaHa] = useState('');
  const [gpsPoint, setGpsPoint] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (talhaoId) {
      loadTalhao();
    }
  }, [talhaoId]);

  const loadTalhao = async () => {
    try {
      const talhao = await talhaoService.getTalhao(talhaoId!);
      setNome(talhao.name);
      setAreaHa(talhao.area_ha.toString());
      setGpsPoint(talhao.gpsPoint || '');
    } catch (error: any) {
      setError('Erro ao carregar talhão');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!nome || !areaHa) {
      setError('Preencha os campos obrigatórios');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const data = {
        farmId: farmId,
        name: nome,
        area_ha: parseFloat(areaHa),
        gpsPoint: gpsPoint || undefined,
      };

      if (talhaoId) {
        await talhaoService.updateTalhao(talhaoId, data);
        setSuccess('Talhão atualizado com sucesso!');
      } else {
        await talhaoService.createTalhao(data);
        setSuccess('Talhão criado com sucesso!');
      }
      triggerRefresh();
      setTimeout(() => navigation.goBack(), 1500);
    } catch (error: any) {
      setError(error.message || 'Erro ao salvar talhão');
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
            label="Nome do Talhão"
            value={nome}
            onChangeText={setNome}
            mode="outlined"
            style={styles.input}
            disabled={saving}
          />

          <TextInput
            label="Área (hectares)"
            value={areaHa}
            onChangeText={setAreaHa}
            mode="outlined"
            keyboardType="decimal-pad"
            style={styles.input}
            disabled={saving}
          />

          <TextInput
            label="Ponto de GPS (opcional)"
            value={gpsPoint}
            onChangeText={setGpsPoint}
            mode="outlined"
            placeholder="Ex: -15.793889, -47.882778"
            style={styles.input}
            disabled={saving}
            multiline
          />

          <Button
            mode="contained"
            onPress={handleSave}
            loading={saving}
            disabled={saving}
            style={styles.button}
            buttonColor="#4CAF50"
          >
            {talhaoId ? 'Atualizar' : 'Criar'} Talhão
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

export default TalhaoFormScreen;
