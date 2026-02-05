import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { Text, Card, FAB, Chip } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FazendasStackParamList } from '../../navigation/types';
import { farmService } from '../../services/farmService';
import { Farm, Talhao } from '../../types';
import { getErrorMessage } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

type NavigationProp = NativeStackNavigationProp<FazendasStackParamList, 'FarmDetails'>;
type RoutePropType = RouteProp<FazendasStackParamList, 'FarmDetails'>;

const FarmDetailsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RoutePropType>();
  const { farmId } = route.params;
  const [farm, setFarm] = useState<Farm | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadFarm();
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={() => navigation.navigate('EditFarm', { farmId })} style={{ marginRight: 16 }}>
          <Ionicons name="pencil" size={24} color="#fff" />
        </TouchableOpacity>
      ),
    });
  }, [farmId]);

  const loadFarm = async () => {
    try {
      const data = await farmService.getById(farmId);
      setFarm(data);
    } catch (error) {
      console.error('Error loading farm:', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadFarm();
    setRefreshing(false);
  };

  if (loading) {
    return <LoadingSpinner message="Carregando fazenda..." />;
  }

  if (!farm) {
    return <EmptyState message="Fazenda nao encontrada" />;
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#4CAF50']} />}>
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.label}>Nome</Text>
            <Text style={styles.value}>{farm.name}</Text>
            <Text style={styles.label}>Localizacao</Text>
            <Text style={styles.value}>{farm.location}</Text>
          </Card.Content>
        </Card>

        <Text style={styles.sectionTitle}>Talhoes ({farm.talhoes?.length || 0})</Text>
        {(!farm.talhoes || farm.talhoes.length === 0) ? (
          <EmptyState icon="grid-outline" message="Nenhum talhao cadastrado" description="Toque em + para adicionar" />
        ) : (
          farm.talhoes.map((talhao: Talhao) => (
            <TouchableOpacity key={talhao.id} onPress={() => navigation.navigate('TalhaoDetails', { talhaoId: talhao.id })}>
              <Card style={styles.talhaoCard}>
                <Card.Content>
                  <Text style={styles.talhaoName}>{talhao.name}</Text>
                  <Text style={styles.talhaoArea}>{Number(talhao.area_ha).toFixed(2)} hectares</Text>
                </Card.Content>
              </Card>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
      <FAB icon="plus" style={styles.fab} onPress={() => navigation.navigate('CreateTalhao', { farmId })} color="#fff" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { flex: 1, padding: 16 },
  card: { marginBottom: 16, elevation: 2 },
  label: { fontSize: 12, color: '#666', marginTop: 8 },
  value: { fontSize: 16, color: '#333', marginTop: 4, fontWeight: '500' },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  talhaoCard: { marginBottom: 12, elevation: 1 },
  talhaoHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  talhaoName: { fontSize: 16, fontWeight: '600', color: '#333', flex: 1 },
  talhaoArea: { fontSize: 14, color: '#666' },
  fab: { position: 'absolute', margin: 16, right: 0, bottom: 0, backgroundColor: '#4CAF50' },
});

export default FarmDetailsScreen;
