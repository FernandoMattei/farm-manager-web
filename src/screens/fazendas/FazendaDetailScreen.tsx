import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, Alert } from 'react-native';
import { Card, FAB, Text, IconButton, Menu } from 'react-native-paper';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { farmService } from '../../services/farmService';
import { talhaoService } from '../../services/talhaoService';
import { Farm, Talhao } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { FazendasStackParamList } from '../../navigation/types';

type FazendaDetailScreenNavigationProp = NativeStackNavigationProp<FazendasStackParamList, 'FazendaDetail'>;
type FazendaDetailScreenRouteProp = RouteProp<FazendasStackParamList, 'FazendaDetail'>;

interface FazendaDetailScreenProps {
  navigation: FazendaDetailScreenNavigationProp;
  route: FazendaDetailScreenRouteProp;
}

const FazendaDetailScreen: React.FC<FazendaDetailScreenProps> = ({ navigation, route }) => {
  const { farmId } = route.params;
  const { isAdmin } = useAuth();
  const { setSelectedTalhao, triggerRefresh, refreshTrigger } = useData();
  const insets = useSafeAreaInsets();
  const [farm, setFarm] = useState<Farm | null>(null);
  const [talhoes, setTalhoes] = useState<Talhao[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [menuVisible, setMenuVisible] = useState<string | null>(null);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [farmId, refreshTrigger])
  );

  const loadData = async () => {
    try {
      const [farmData, talhoesData] = await Promise.all([
        farmService.getFarm(farmId),
        talhaoService.getTalhoesByFazenda(farmId),
      ]);
      setFarm(farmData);
      setTalhoes(talhoesData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleDeleteTalhao = (talhaoId: string) => {
    Alert.alert(
      'Confirmar Exclusão',
      'Tem certeza que deseja excluir este talhão? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await talhaoService.deleteTalhao(talhaoId);
              triggerRefresh();
            } catch (error) {
              console.error('Erro ao excluir talhão:', error);
            }
          },
        },
      ]
    );
  };

  const renderTalhaoItem = ({ item }: { item: Talhao }) => (
    <Card
      style={styles.talhaoCard}
      onPress={() => {
        setSelectedTalhao(item);
        navigation.navigate('TalhaoDetail', { talhaoId: item.id });
      }}
    >
      <Card.Content>
        <View style={styles.talhaoHeader}>
          <View style={styles.talhaoInfo}>
            <Text style={styles.talhaoName}>{item.name}</Text>
            <Text style={styles.talhaoDetail}>
              {item.area_ha} ha
            </Text>
          </View>
          {isAdmin && (
            <Menu
              visible={menuVisible === item.id}
              onDismiss={() => setMenuVisible(null)}
              anchor={
                <IconButton
                  icon="dots-vertical"
                  size={20}
                  onPress={() => setMenuVisible(item.id)}
                />
              }
            >
              <Menu.Item
                onPress={() => {
                  setMenuVisible(null);
                  navigation.navigate('TalhaoForm', { talhaoId: item.id, farmId });
                }}
                title="Editar"
              />
              <Menu.Item
                onPress={() => {
                  setMenuVisible(null);
                  handleDeleteTalhao(item.id);
                }}
                title="Excluir"
              />
            </Menu>
          )}
        </View>
      </Card.Content>
    </Card>
  );

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <View style={styles.container}>
        {farm && (
          <Card style={styles.farmCard}>
            <Card.Content>
              <Text style={styles.farmName}>{farm.name}</Text>
              <Text style={styles.farmLocation}>{farm.location}</Text>
              <View style={styles.farmStats}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{farm.totalArea || 0}</Text>
                  <Text style={styles.statLabel}>hectares totais</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{farm.talhoesCount || talhoes.length}</Text>
                  <Text style={styles.statLabel}>talhões</Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        )}

        {talhoes.length === 0 ? (
          <EmptyState
            icon="grass"
            title="Nenhum talhão cadastrado"
            message="Adicione talhões a esta fazenda para começar."
            actionLabel={isAdmin ? 'Adicionar Talhão' : undefined}
            onAction={isAdmin ? () => navigation.navigate('TalhaoForm', { farmId }) : undefined}
          />
        ) : (
          <FlatList
            data={talhoes}
            renderItem={renderTalhaoItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} colors={['#4CAF50']} />
            }
          />
        )}

        {isAdmin && (
          <FAB
            icon="plus"
            style={[styles.fab, { bottom: insets.bottom > 0 ? 90 + insets.bottom : 100 }]}
            onPress={() => navigation.navigate('TalhaoForm', { farmId })}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  container: {
    flex: 1,
  },
  farmCard: {
    margin: 16,
    marginBottom: 8,
  },
  farmName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  farmLocation: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  farmStats: {
    flexDirection: 'row',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 16,
  },
  listContent: {
    padding: 16,
    paddingTop: 8,
  },
  talhaoCard: {
    marginBottom: 12,
  },
  talhaoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  talhaoInfo: {
    flex: 1,
  },
  talhaoName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  talhaoDetail: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: '#4CAF50',
  },
});

export default FazendaDetailScreen;
