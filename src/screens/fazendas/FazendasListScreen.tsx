import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Card, FAB, Text, Searchbar, IconButton } from 'react-native-paper';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { farmService } from '../../services/farmService';
import { Farm } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FazendasStackParamList } from '../../navigation/types';

type FazendasListScreenNavigationProp = NativeStackNavigationProp<
  FazendasStackParamList,
  'FazendasList'
>;

interface FazendasListScreenProps {
  navigation: FazendasListScreenNavigationProp;
}

const FazendasListScreen: React.FC<FazendasListScreenProps> = ({ navigation }) => {
  const { isAdmin } = useAuth();
  const { setSelectedFarm, refreshTrigger } = useData();
  const insets = useSafeAreaInsets();
  const [farms, setFarms] = useState<Farm[]>([]);
  const [filteredFarms, setFilteredFarms] = useState<Farm[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [initialLoadDone, setInitialLoadDone] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      console.log('FazendasList: Screen focused, reloading farms');
      loadFarms();
      return () => {
        console.log('FazendasList: Screen unfocused');
      };
    }, [])
  );

  const loadFarms = async () => {
    try {
      console.log('FazendasList: Fetching farms from API...');
      const data = await farmService.getFarms();
      console.log('FazendasList: Received farms:', data.length, 'farms');
      if (data.length > 0) {
        console.log('FazendasList: First farm:', JSON.stringify(data[0]));
      }
      setFarms(data);
      setFilteredFarms(data);
      setInitialLoadDone(true);
    } catch (error) {
      console.error('FazendasList: Error loading farms:', error);
    } finally {
      if (!initialLoadDone) {
        setLoading(false);
      }
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadFarms();
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      setFilteredFarms(farms);
    } else {
      const filtered = farms.filter((farm) =>
        farm.name.toLowerCase().includes(query.toLowerCase()) ||
        farm.location.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredFarms(filtered);
    }
  };

  const handleFarmPress = (farm: Farm) => {
    setSelectedFarm(farm);
    navigation.navigate('FazendaDetail', { farmId: farm.id });
  };

  const renderFarmItem = ({ item }: { item: Farm }) => (
    <Card style={styles.farmCard} onPress={() => handleFarmPress(item)}>
      <Card.Content>
        <View style={styles.farmHeader}>
          <Text style={styles.farmName}>{item.name}</Text>
          {isAdmin && (
            <IconButton
              icon="pencil"
              size={20}
              onPress={() => navigation.navigate('FarmForm', { farmId: item.id })}
            />
          )}
        </View>
        <Text style={styles.farmLocation}>{item.location}</Text>
        <View style={styles.farmStats}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{item.totalArea || 0}</Text>
            <Text style={styles.statLabel}>hectares</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{item.talhoesCount || 0}</Text>
            <Text style={styles.statLabel}>talhões</Text>
          </View>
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
        <Searchbar
          placeholder="Buscar fazendas..."
          onChangeText={handleSearch}
          value={searchQuery}
          style={styles.searchBar}
        />

        {filteredFarms.length === 0 ? (
          <EmptyState
            icon="agriculture"
            title="Nenhuma fazenda encontrada"
            message={
              searchQuery
                ? 'Nenhuma fazenda corresponde à sua busca.'
                : 'Comece cadastrando sua primeira fazenda.'
            }
            actionLabel={!searchQuery && isAdmin ? 'Adicionar Fazenda' : undefined}
            onAction={!searchQuery && isAdmin ? () => navigation.navigate('FarmForm', {}) : undefined}
          />
        ) : (
          <FlatList
            data={filteredFarms}
            renderItem={renderFarmItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4CAF50']} />
            }
          />
        )}

        {isAdmin && (
          <FAB
            icon="plus"
            style={[styles.fab, { bottom: insets.bottom > 0 ? 90 + insets.bottom : 100 }]}
            onPress={() => navigation.navigate('FarmForm', {})}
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
  searchBar: {
    margin: 16,
    elevation: 2,
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
  },
  farmCard: {
    marginBottom: 12,
  },
  farmHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  farmName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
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
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: '#4CAF50',
  },
});

export default FazendasListScreen;
