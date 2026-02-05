import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { Text, Card, FAB, Chip, Portal, Button as PaperButton } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FazendasStackParamList } from '../../navigation/types';
import { talhaoService } from '../../services/talhaoService';
import { plantioService } from '../../services/plantioService';
import { aplicacaoService } from '../../services/aplicacaoService';
import { Talhao, Plantio, Aplicacao } from '../../types';
import { getErrorMessage } from '../../services/api';
import { formatDateForDisplay } from '../../utils/dateUtils';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

type NavigationProp = NativeStackNavigationProp<FazendasStackParamList, 'TalhaoDetails'>;
type RoutePropType = RouteProp<FazendasStackParamList, 'TalhaoDetails'>;

const TalhaoDetailsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RoutePropType>();
  const { talhaoId } = route.params;
  const [talhao, setTalhao] = useState<Talhao | null>(null);
  const [plantios, setPlantios] = useState<Plantio[]>([]);
  const [aplicacoes, setAplicacoes] = useState<Aplicacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'plantios' | 'aplicacoes'>('plantios');
  const [fabOpen, setFabOpen] = useState(false);

  useEffect(() => {
    loadData();
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={() => navigation.navigate('EditTalhao', { talhaoId })} style={{ marginRight: 16 }}>
          <Ionicons name="pencil" size={24} color="#fff" />
        </TouchableOpacity>
      ),
    });
  }, [talhaoId]);

  const loadData = async () => {
    try {
      const [talhaoData, plantiosData, aplicacoesData] = await Promise.all([
        talhaoService.getById(talhaoId),
        plantioService.getAllByTalhao(talhaoId),
        aplicacaoService.getAllByTalhao(talhaoId),
      ]);
      setTalhao(talhaoData);
      setPlantios(plantiosData);
      setAplicacoes(aplicacoesData);
    } catch (error) {
      console.error('Error loading talhao:', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  if (loading) {
    return <LoadingSpinner message="Carregando talhao..." />;
  }

  if (!talhao) {
    return <EmptyState message="Talhao nao encontrado" />;
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#4CAF50']} />}>
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.name}>{talhao.name}</Text>
            <Text style={styles.area}>{Number(talhao.area_ha).toFixed(2)} hectares</Text>
            {talhao.gpsPoint && <Text style={styles.coords}>GPS: {talhao.gpsPoint}</Text>}
          </Card.Content>
        </Card>

        <View style={styles.tabs}>
          <PaperButton mode={activeTab === 'plantios' ? 'contained' : 'outlined'} onPress={() => setActiveTab('plantios')} style={styles.tab} buttonColor={activeTab === 'plantios' ? '#4CAF50' : undefined}>
            Plantios ({plantios.length})
          </PaperButton>
          <PaperButton mode={activeTab === 'aplicacoes' ? 'contained' : 'outlined'} onPress={() => setActiveTab('aplicacoes')} style={styles.tab} buttonColor={activeTab === 'aplicacoes' ? '#4CAF50' : undefined}>
            Aplicacoes ({aplicacoes.length})
          </PaperButton>
        </View>

        {activeTab === 'plantios' ? (
          plantios.length === 0 ? (
            <EmptyState icon="leaf-outline" message="Nenhum plantio registrado" description="Toque em + para adicionar" />
          ) : (
            plantios.map((plantio) => (
              <TouchableOpacity key={plantio.id} onPress={() => navigation.navigate('EditPlantio', { plantioId: plantio.id })}>
                <Card style={styles.itemCard}>
                  <Card.Content>
                    <Text style={styles.itemTitle}>{plantio.cultivar}</Text>
                    <Text style={styles.itemSubtitle}>Populacao: {plantio.populacao.toLocaleString()} plantas/ha</Text>
                    <Text style={styles.itemDate}>{formatDateForDisplay(plantio.data)}</Text>
                  </Card.Content>
                </Card>
              </TouchableOpacity>
            ))
          )
        ) : (
          aplicacoes.length === 0 ? (
            <EmptyState icon="water-outline" message="Nenhuma aplicacao registrada" description="Toque em + para adicionar" />
          ) : (
            aplicacoes.map((aplicacao) => (
              <TouchableOpacity key={aplicacao.id} onPress={() => navigation.navigate('EditAplicacao', { aplicacaoId: aplicacao.id })}>
                <Card style={styles.itemCard}>
                  <Card.Content>
                    <View style={styles.aplicacaoHeader}>
                      <Text style={styles.itemTitle}>{aplicacao.produto}</Text>
                      <Chip mode="flat" compact>{aplicacao.tipo}</Chip>
                    </View>
                    <Text style={styles.itemSubtitle}>Dosagem: {aplicacao.dosagem}</Text>
                    <Text style={styles.itemSubtitle}>Area: {Number(aplicacao.area_aplicada_ha).toFixed(2)} ha</Text>
                    <Text style={styles.itemDate}>{formatDateForDisplay(aplicacao.data)}</Text>
                  </Card.Content>
                </Card>
              </TouchableOpacity>
            ))
          )
        )}
      </ScrollView>

      <Portal>
        <FAB.Group
          open={fabOpen}
          visible
          icon={fabOpen ? 'close' : 'plus'}
          actions={[
            { icon: 'leaf', label: 'Novo Plantio', onPress: () => navigation.navigate('CreatePlantio', { talhaoId }) },
            { icon: 'water', label: 'Nova Aplicacao', onPress: () => navigation.navigate('CreateAplicacao', { talhaoId }) },
          ]}
          onStateChange={({ open }) => setFabOpen(open)}
          fabStyle={{ backgroundColor: '#4CAF50' }}
        />
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { flex: 1, padding: 16 },
  card: { marginBottom: 16, elevation: 2 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  name: { fontSize: 20, fontWeight: 'bold', color: '#333', flex: 1 },
  area: { fontSize: 16, color: '#666', marginTop: 8 },
  coords: { fontSize: 14, color: '#999', marginTop: 4 },
  tabs: { flexDirection: 'row', marginBottom: 16 },
  tab: { flex: 1, marginHorizontal: 4 },
  itemCard: { marginBottom: 12, elevation: 1 },
  itemTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
  itemSubtitle: { fontSize: 14, color: '#666', marginTop: 4 },
  itemDate: { fontSize: 12, color: '#999', marginTop: 8 },
  aplicacaoHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
});

export default TalhaoDetailsScreen;
