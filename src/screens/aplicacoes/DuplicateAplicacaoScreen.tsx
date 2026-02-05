import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Text,
  Button,
  Checkbox,
  ActivityIndicator,
  Banner,
} from 'react-native-paper';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { FazendasStackParamList } from '../../navigation/types';
import { aplicacaoService } from '../../services/aplicacaoService';
import { talhaoService } from '../../services/talhaoService';
import { Talhao } from '../../types';
import { useData } from '../../contexts/DataContext';

type DuplicateAplicacaoScreenRouteProp = RouteProp<FazendasStackParamList, 'DuplicateAplicacao'>;

const DuplicateAplicacaoScreen: React.FC = () => {
  const route = useRoute<DuplicateAplicacaoScreenRouteProp>();
  const navigation = useNavigation();
  const { aplicacaoId, farmId, currentTalhaoId } = route.params;
  const { triggerRefresh } = useData();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [talhoes, setTalhoes] = useState<Talhao[]>([]);
  const [selectedTalhoes, setSelectedTalhoes] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadTalhoes();
  }, [farmId]);

  const loadTalhoes = async () => {
    try {
      const allTalhoes = await talhaoService.getTalhoesByFazenda(farmId);
      // Excluir o talhão atual
      const otherTalhoes = allTalhoes.filter(t => t.id !== currentTalhaoId);
      setTalhoes(otherTalhoes);
    } catch (error: any) {
      console.error('Erro ao carregar talhões:', error);
      setError('Erro ao carregar talhões');
    } finally {
      setLoading(false);
    }
  };

  const toggleTalhao = (talhaoId: string) => {
    setSelectedTalhoes(prev => {
      if (prev.includes(talhaoId)) {
        return prev.filter(id => id !== talhaoId);
      } else {
        return [...prev, talhaoId];
      }
    });
  };

  const handleDuplicate = async () => {
    if (selectedTalhoes.length === 0) {
      setError('Selecione pelo menos um talhão');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const result = await aplicacaoService.duplicateAplicacao(aplicacaoId, selectedTalhoes);
      setSuccess(`Aplicação copiada para ${result.count} talhões com sucesso!`);
      triggerRefresh();
      setTimeout(() => navigation.goBack(), 2000);
    } catch (error: any) {
      console.error('Erro ao duplicar aplicação:', error);
      setError(error.response?.data?.message || 'Erro ao duplicar aplicação');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {error ? (
          <Banner visible={!!error} icon="alert-circle" style={styles.errorBanner}>
            {error}
          </Banner>
        ) : null}

        {success ? (
          <Banner visible={!!success} icon="check-circle" style={styles.successBanner}>
            {success}
          </Banner>
        ) : null}

        <Text style={styles.title}>Copiar para outros talhões</Text>
        <Text style={styles.subtitle}>
          Selecione os talhões da mesma fazenda onde deseja copiar esta aplicação
        </Text>

        {talhoes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Não há outros talhões nesta fazenda</Text>
          </View>
        ) : (
          <View style={styles.checkboxContainer}>
            {talhoes.map(talhao => (
              <View key={talhao.id} style={styles.checkboxItem}>
                <Checkbox.Android
                  status={selectedTalhoes.includes(talhao.id) ? 'checked' : 'unchecked'}
                  onPress={() => toggleTalhao(talhao.id)}
                  color="#4CAF50"
                  disabled={saving}
                />
                <Text
                  style={styles.checkboxLabel}
                  onPress={() => !saving && toggleTalhao(talhao.id)}
                >
                  {talhao.name} ({talhao.area_ha} ha)
                </Text>
              </View>
            ))}
          </View>
        )}

        {talhoes.length > 0 && (
          <View style={styles.buttonContainer}>
            <Button
              mode="contained"
              onPress={handleDuplicate}
              disabled={saving || selectedTalhoes.length === 0}
              loading={saving}
              style={styles.button}
              buttonColor="#4CAF50"
            >
              Copiar para {selectedTalhoes.length} talhão(ões)
            </Button>

            <Button
              mode="outlined"
              onPress={() => navigation.goBack()}
              disabled={saving}
              style={styles.button}
              textColor="#666"
            >
              Cancelar
            </Button>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 16,
  },
  errorBanner: {
    backgroundColor: '#ffebee',
    marginBottom: 16,
  },
  successBanner: {
    backgroundColor: '#e8f5e9',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  checkboxContainer: {
    marginBottom: 24,
  },
  checkboxItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
    elevation: 1,
  },
  checkboxLabel: {
    fontSize: 16,
    marginLeft: 8,
    flex: 1,
    color: '#333',
  },
  buttonContainer: {
    gap: 12,
  },
  button: {
    marginBottom: 8,
  },
});

export default DuplicateAplicacaoScreen;
