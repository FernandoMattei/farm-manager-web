import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Image, Alert, Dimensions } from 'react-native';
import { Card, FAB, Text, Chip, IconButton } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { talhaoService } from '../../services/talhaoService';
import { plantioService } from '../../services/plantioService';
import { aplicacaoService } from '../../services/aplicacaoService';
import { fotoService } from '../../services/fotoService';
import { Talhao, Plantio, Aplicacao, TalhaoFoto } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { FazendasStackParamList } from '../../navigation/types';
import { format } from 'date-fns';
import { UniversalImagePicker } from '../../components/UniversalImagePicker';

type TalhaoDetailScreenNavigationProp = NativeStackNavigationProp<FazendasStackParamList, 'TalhaoDetail'>;
type TalhaoDetailScreenRouteProp = RouteProp<FazendasStackParamList, 'TalhaoDetail'>;

interface TalhaoDetailScreenProps {
  navigation: TalhaoDetailScreenNavigationProp;
  route: TalhaoDetailScreenRouteProp;
}

const TalhaoDetailScreen: React.FC<TalhaoDetailScreenProps> = ({ navigation, route }) => {
  const { talhaoId } = route.params;
  const { isAdmin } = useAuth();
  const { refreshTrigger } = useData();
  const [talhao, setTalhao] = useState<Talhao | null>(null);
  const [plantios, setPlantios] = useState<Plantio[]>([]);
  const [aplicacoes, setAplicacoes] = useState<Aplicacao[]>([]);
  const [fotos, setFotos] = useState<TalhaoFoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [talhaoId, refreshTrigger])
  );

  const loadData = async () => {
    try {
      const [talhaoData, plantiosData, aplicacoesData, fotosData] = await Promise.all([
        talhaoService.getTalhao(talhaoId),
        plantioService.getPlantiosByTalhao(talhaoId),
        aplicacaoService.getAplicacoesByTalhao(talhaoId),
        fotoService.getFotos(talhaoId),
      ]);
      setTalhao(talhaoData);
      setPlantios(plantiosData);
      setAplicacoes(aplicacoesData);
      setFotos(fotosData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleTakePicture = async () => {
    try {
      setUploading(true);
      
      const result = await UniversalImagePicker.pickImage();
      
      if (result) {
        const base64Image = `data:image/jpeg;base64,${result.base64}`;

        await fotoService.uploadFoto(talhaoId, {
          imageData: base64Image,
          latitude: result.latitude,
          longitude: result.longitude,
        });

        Alert.alert('Sucesso', 'Foto salva com sucesso!');
        loadData();
      }
    } catch (error) {
      console.error('Erro ao tirar foto:', error);
      Alert.alert('Erro', 'Não foi possível salvar a foto. Tente novamente.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFoto = async (fotoId: string) => {
    Alert.alert(
      'Confirmar Exclusão',
      'Deseja realmente excluir esta foto?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await fotoService.deleteFoto(fotoId);
              Alert.alert('Sucesso', 'Foto excluída com sucesso!');
              loadData();
            } catch (error) {
              console.error('Erro ao excluir foto:', error);
              Alert.alert('Erro', 'Não foi possível excluir a foto.');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} colors={['#4CAF50']} />
        }
      >
        {talhao && (
          <Card style={styles.infoCard}>
            <Card.Content>
              <View style={styles.headerRow}>
                <View style={styles.headerInfo}>
                  <Text style={styles.talhaoName}>{talhao.name}</Text>
                  <View style={styles.chips}>
                    <Chip icon="square-outline" style={styles.chip}>{talhao.area_ha} ha</Chip>
                    {talhao.gpsPoint && (
                      <Chip icon="map-marker" style={styles.chip}>{talhao.gpsPoint}</Chip>
                    )}
                  </View>
                </View>
                <IconButton
                  icon="pencil"
                  size={24}
                  iconColor="#4CAF50"
                  onPress={() => navigation.navigate('EditTalhao', { talhaoId: talhao.id, farmId: talhao.farm?.id || '' })}
                />
              </View>
            </Card.Content>
          </Card>
        )}

        <Card style={styles.sectionCard}>
          <Card.Title title="Plantios Recentes" />
          <Card.Content>
            {plantios.length === 0 ? (
              <Text style={styles.emptyText}>Nenhum plantio registrado</Text>
            ) : (
              plantios.slice(0, 5).map((plantio) => (
                <View key={plantio.id} style={styles.itemRow}>
                  <View style={styles.itemContent}>
                    <Text style={styles.itemTitle}>{plantio.cultura.toUpperCase()} - {plantio.cultivar}</Text>
                    <Text style={styles.itemSubtitle}>
                      {format(new Date(plantio.data), 'dd/MM/yyyy')} • {plantio.populacao} pl/ha
                      {plantio.aduboKgHa && ` • ${plantio.aduboKgHa} kg/ha adubo`}
                    </Text>
                  </View>
                  <IconButton
                    icon="pencil"
                    size={20}
                    iconColor="#4CAF50"
                    onPress={() => navigation.navigate('EditPlantio', { plantioId: plantio.id })}
                  />
                </View>
              ))
            )}
          </Card.Content>
        </Card>

        <Card style={styles.sectionCard}>
          <Card.Title title="Fotos do Talhão" subtitle={`${fotos.length} foto(s)`} />
          <Card.Content>
            {fotos.length === 0 ? (
              <Text style={styles.emptyText}>Nenhuma foto registrada</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {fotos.map((foto) => (
                  <View key={foto.id} style={styles.fotoContainer}>
                    <Image source={{ uri: foto.imageUrl }} style={styles.fotoImage} />
                    <View style={styles.fotoInfo}>
                      {foto.latitude && foto.longitude && (
                        <Text style={styles.fotoGPS}>
                          📍 {foto.latitude.toFixed(6)}, {foto.longitude.toFixed(6)}
                        </Text>
                      )}
                      <Text style={styles.fotoDate}>
                        {format(new Date(foto.createdAt), 'dd/MM/yyyy HH:mm')}
                      </Text>
                    </View>
                    <IconButton
                      icon="delete"
                      size={20}
                      iconColor="#FF5252"
                      style={styles.deleteButton}
                      onPress={() => handleDeleteFoto(foto.id)}
                    />
                  </View>
                ))}
              </ScrollView>
            )}
          </Card.Content>
        </Card>

        <Card style={styles.sectionCard}>
          <Card.Title title="Aplicações Recentes" />
          <Card.Content>
            {aplicacoes.length === 0 ? (
              <Text style={styles.emptyText}>Nenhuma aplicação registrada</Text>
            ) : (
              aplicacoes.slice(0, 5).map((aplicacao) => (
                <View key={aplicacao.id} style={styles.itemRow}>
                  <View style={styles.itemContent}>
                    <Text style={styles.itemTitle}>{aplicacao.produto}</Text>
                    <Text style={styles.itemSubtitle}>
                      {format(new Date(aplicacao.data), 'dd/MM/yyyy')} • {aplicacao.tipo} • {aplicacao.dosagem}
                    </Text>
                  </View>
                  <View style={styles.iconButtons}>
                    <IconButton
                      icon="content-copy"
                      size={20}
                      iconColor="#2196F3"
                      onPress={() => navigation.navigate('DuplicateAplicacao', {
                        aplicacaoId: aplicacao.id,
                        farmId: talhao?.farm?.id || '',
                        currentTalhaoId: talhaoId,
                      })}
                    />
                    <IconButton
                      icon="pencil"
                      size={20}
                      iconColor="#4CAF50"
                      onPress={() => navigation.navigate('EditAplicacao', { aplicacaoId: aplicacao.id })}
                    />
                  </View>
                </View>
              ))
            )}
          </Card.Content>
        </Card>
      </ScrollView>

      <FAB.Group
        open={fabOpen}
        visible
        icon={fabOpen ? 'close' : 'plus'}
        actions={[
          {
            icon: 'camera',
            label: 'Tirar Foto',
            onPress: handleTakePicture,
          },
          {
            icon: 'grass',
            label: 'Novo Plantio',
            onPress: () => navigation.navigate('PlantioForm', { talhaoId }),
          },
          {
            icon: 'opacity',
            label: 'Nova Aplicação',
            onPress: () => navigation.navigate('AplicacaoForm', { talhaoId }),
          },
        ]}
        onStateChange={({ open }) => setFabOpen(open)}
        fabStyle={styles.fab}
        style={styles.fabGroup}
      />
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
  scrollContent: {
    paddingBottom: 100,
  },
  infoCard: {
    margin: 16,
    marginBottom: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerInfo: {
    flex: 1,
  },
  talhaoName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: '#E8F5E9',
  },
  sectionCard: {
    margin: 16,
    marginTop: 8,
  },
  item: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  itemContent: {
    flex: 1,
  },
  iconButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  itemSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 20,
  },
  fotoContainer: {
    marginRight: 12,
    width: 200,
    position: 'relative',
  },
  fotoImage: {
    width: 200,
    height: 150,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  fotoInfo: {
    marginTop: 8,
  },
  fotoGPS: {
    fontSize: 12,
    color: '#666',
  },
  fotoDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  deleteButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: 'white',
    margin: 0,
  },
  fabGroup: {
    paddingBottom: 16,
  },
  fab: {
    backgroundColor: '#4CAF50',
  },
});

export default TalhaoDetailScreen;
