import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Image, Platform, Alert } from 'react-native';
import { Card, Text, Button, SegmentedButtons, Chip, TextInput } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { reportService } from '../../services/reportService';
import { farmService } from '../../services/farmService';
import { fotoService } from '../../services/fotoService';
import { Plantio, Aplicacao, Farm, Talhao, TalhaoFoto } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import { format } from 'date-fns';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

interface TalhaoWithData extends Talhao {
  plantios: Plantio[];
  aplicacoes: Aplicacao[];
  fotos: TalhaoFoto[];
}

interface FarmWithTalhoes extends Farm {
  talhoes: TalhaoWithData[];
}

const RelatoriosScreen: React.FC = () => {
  const [view, setView] = useState('daily');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [plantios, setPlantios] = useState<Plantio[]>([]);
  const [aplicacoes, setAplicacoes] = useState<Aplicacao[]>([]);
  const [farmsWithData, setFarmsWithData] = useState<FarmWithTalhoes[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Convert DD-MM-YYYY to YYYY-MM-DD for API
  const convertDateToAPI = (dateStr: string): string | undefined => {
    if (!dateStr) return undefined;
    const parts = dateStr.split('-');
    if (parts.length !== 3) return undefined;
    const [day, month, year] = parts;
    if (day.length !== 2 || month.length !== 2 || year.length !== 4) return undefined;
    return `${year}-${month}-${day}`;
  };

  const loadDailyReport = async () => {
    setLoading(true);
    try {
      const report = await reportService.getDailyReport(format(new Date(), 'yyyy-MM-dd'));
      setPlantios(report.plantios || []);
      setAplicacoes(report.aplicacoes || []);
    } catch (error) {
      console.error('Erro ao carregar relatório:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadHistory = async () => {
    setLoading(true);
    try {
      const apiStartDate = convertDateToAPI(startDate);
      const apiEndDate = convertDateToAPI(endDate);
      const history = await reportService.getHistory(apiStartDate, apiEndDate);
      const allPlantios = history.plantios || [];
      const allAplicacoes = history.aplicacoes || [];

      // Get all farms
      const farms = await farmService.getFarms();

      // Group data by farm and talhao
      const farmsData: FarmWithTalhoes[] = [];

      for (const farm of farms) {
        const farmData: FarmWithTalhoes = {
          ...farm,
          talhoes: [],
        };

        // Get talhoes for this farm
        const farmDetails = await farmService.getFarm(farm.id);
        
        for (const talhao of farmDetails.talhoes || []) {
          // Get plantios for this talhao
          const talhaoPlantios = allPlantios.filter(
            (p) => p.talhao?.id === talhao.id
          );

          // Get aplicacoes for this talhao
          const talhaoAplicacoes = allAplicacoes.filter(
            (a) => a.talhao?.id === talhao.id
          );

          // Get fotos for this talhao
          let talhaoFotos: TalhaoFoto[] = [];
          try {
            talhaoFotos = await fotoService.getFotos(talhao.id);
          } catch (error) {
            console.error('Erro ao carregar fotos do talhão:', error);
          }

          // Only include talhoes that have data
          if (talhaoPlantios.length > 0 || talhaoAplicacoes.length > 0 || talhaoFotos.length > 0) {
            farmData.talhoes.push({
              ...talhao,
              plantios: talhaoPlantios,
              aplicacoes: talhaoAplicacoes,
              fotos: talhaoFotos,
            });
          }
        }

        // Only include farms that have talhoes with data
        if (farmData.talhoes.length > 0) {
          farmsData.push(farmData);
        }
      }

      setFarmsWithData(farmsData);
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleDownloadExcel = async () => {
    try {
      setLoading(true);
      
      const apiStartDate = convertDateToAPI(startDate);
      const apiEndDate = convertDateToAPI(endDate);
      const base64data = await reportService.downloadProductsExcel(
        apiStartDate,
        apiEndDate
      );
      
      const filename = `produtos_${format(new Date(), 'yyyy-MM-dd')}.xlsx`;
      
      if (Platform.OS === 'web') {
        // Web download
        const byteCharacters = atob(base64data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { 
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
        });
        
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        Alert.alert('Sucesso', 'Relatório baixado com sucesso!');
      } else {
        // Mobile download
        const fileUri = FileSystem.documentDirectory + filename;
        
        await FileSystem.writeAsStringAsync(fileUri, base64data, {
          encoding: FileSystem.EncodingType.Base64,
        });
        
        const canShare = await Sharing.isAvailableAsync();
        if (canShare) {
          await Sharing.shareAsync(fileUri, {
            mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            UTI: 'com.microsoft.excel.xlsx',
          });
        } else {
          Alert.alert('Sucesso', 'Relatório salvo em: ' + fileUri);
        }
      }
    } catch (error: any) {
      console.error('Erro ao baixar Excel:', error);
      Alert.alert('Erro', 'Não foi possível baixar o relatório');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (view === 'daily') {
      loadDailyReport();
    } else {
      loadHistory();
    }
  }, [view]);

  if (loading) {
    return <LoadingSpinner />;
  }

  const renderDailyView = () => (
    <>
      <Card style={styles.card}>
        <Card.Title title="Plantios" />
        <Card.Content>
          {plantios.length === 0 ? (
            <Text style={styles.emptyText}>Nenhum plantio registrado hoje</Text>
          ) : (
            plantios.map((p) => (
              <View key={p.id} style={styles.item}>
                <Text style={styles.itemTitle}>{p.cultivar}</Text>
                <Text style={styles.itemSubtitle}>
                  {format(new Date(p.data), 'dd/MM/yyyy')} • {p.populacao} pl/ha
                </Text>
                {p.talhao && (
                  <Text style={styles.itemLocation}>
                    {p.talhao.fazenda?.name} • Talhão: {p.talhao.name}
                  </Text>
                )}
              </View>
            ))
          )}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Title title="Aplicações" />
        <Card.Content>
          {aplicacoes.length === 0 ? (
            <Text style={styles.emptyText}>Nenhuma aplicação registrada hoje</Text>
          ) : (
            aplicacoes.map((a) => (
              <View key={a.id} style={styles.item}>
                <Text style={styles.itemTitle}>{a.produto}</Text>
                <Text style={styles.itemSubtitle}>
                  {format(new Date(a.data), 'dd/MM/yyyy')} • {a.tipo} • {a.dosagem}
                </Text>
                {a.talhao && (
                  <Text style={styles.itemLocation}>
                    {a.talhao.fazenda?.name} • Talhão: {a.talhao.name}
                  </Text>
                )}
              </View>
            ))
          )}
        </Card.Content>
      </Card>
    </>
  );

  const renderHistoryView = () => {
    if (farmsWithData.length === 0) {
      return (
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.emptyText}>Nenhum histórico encontrado</Text>
          </Card.Content>
        </Card>
      );
    }

    return farmsWithData.map((farm) => (
      <View key={farm.id}>
        <Text style={styles.farmTitle}>{farm.name}</Text>
        
        {farm.talhoes.map((talhao) => {
          // Calculate total per product (dosagem × area)
          const produtoTotals = new Map<string, { total: number; count: number; tipo: string }>();
          talhao.aplicacoes.forEach((a) => {
            // Extract numeric value from dosagem (e.g., "2L/ha" -> 2)
            const dosagemMatch = a.dosagem.match(/(\d+(?:\.\d+)?)/);
            const dosagemValue = dosagemMatch ? parseFloat(dosagemMatch[1]) : 0;
            
            // Multiply by talhao area to get total liters
            const totalLitros = dosagemValue * Number(talhao.area_ha);
            
            if (produtoTotals.has(a.produto)) {
              const current = produtoTotals.get(a.produto)!;
              produtoTotals.set(a.produto, {
                total: current.total + totalLitros,
                count: current.count + 1,
                tipo: a.tipo,
              });
            } else {
              produtoTotals.set(a.produto, {
                total: totalLitros,
                count: 1,
                tipo: a.tipo,
              });
            }
          });

          return (
            <Card key={talhao.id} style={styles.talhaoCard}>
              <Card.Title
                title={talhao.name}
                subtitle={`${talhao.area_ha} ha`}
                titleStyle={styles.talhaoTitle}
              />
              <Card.Content>
                {/* Plantios */}
                {talhao.plantios.length > 0 && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Plantios ({talhao.plantios.length})</Text>
                    {talhao.plantios.map((p) => (
                      <View key={p.id} style={styles.subItem}>
                        <Text style={styles.subItemTitle}>{p.cultivar}</Text>
                        <Text style={styles.subItemText}>
                          {format(new Date(p.data), 'dd/MM/yyyy')} • {p.populacao} pl/ha
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Aplicações */}
                {talhao.aplicacoes.length > 0 && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Aplicações ({talhao.aplicacoes.length})</Text>
                    {talhao.aplicacoes.map((a) => (
                      <View key={a.id} style={styles.subItem}>
                        <Text style={styles.subItemTitle}>{a.produto}</Text>
                        <Text style={styles.subItemText}>
                          {format(new Date(a.data), 'dd/MM/yyyy')} • {a.tipo} • {a.dosagem}
                        </Text>
                      </View>
                    ))}
                    
                    {/* Total por Produto */}
                    <View style={styles.totalSection}>
                      <Text style={styles.totalTitle}>Total por Produto (Talhão):</Text>
                      {Array.from(produtoTotals.entries()).map(([produto, data]) => (
                        <View key={produto} style={styles.totalItem}>
                          <Text style={styles.totalProduto}>{produto}</Text>
                          <Text style={styles.totalValue}>
                            {data.total.toFixed(1)} L • {data.count}x aplicações
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

              {/* Fotos */}
              {talhao.fotos.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Fotos ({talhao.fotos.length})</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.fotosContainer}>
                    {talhao.fotos.map((foto) => (
                      <View key={foto.id} style={styles.fotoItem}>
                        <Image
                          source={{ uri: foto.imageUrl }}
                          style={styles.fotoImage}
                          resizeMode="cover"
                        />
                        <Text style={styles.fotoDate}>
                          {format(new Date(foto.createdAt), 'dd/MM/yyyy HH:mm')}
                        </Text>
                        {foto.latitude && foto.longitude && (
                          <Text style={styles.fotoGps} numberOfLines={1}>
                            GPS: {Number(foto.latitude).toFixed(5)}, {Number(foto.longitude).toFixed(5)}
                          </Text>
                        )}
                      </View>
                    ))}
                  </ScrollView>
                </View>
              )}

                {/* Summary */}
                <View style={styles.summaryContainer}>
                  <Chip icon="seed" style={styles.chip} textStyle={styles.chipText}>
                    {talhao.plantios.length} plantios
                  </Chip>
                  <Chip icon="spray" style={styles.chip} textStyle={styles.chipText}>
                    {talhao.aplicacoes.length} aplicações
                  </Chip>
                  <Chip icon="camera" style={styles.chip} textStyle={styles.chipText}>
                    {talhao.fotos.length} fotos
                  </Chip>
                </View>
              </Card.Content>
            </Card>
          );
        })}
      </View>
    ));
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        <SegmentedButtons
          value={view}
          onValueChange={setView}
          buttons={[
            { value: 'daily', label: 'Hoje' },
            { value: 'history', label: 'Histórico' },
          ]}
          style={styles.segmented}
        />

        {view === 'history' && (
          <View style={styles.dateFilters}>
            <TextInput
              label="Data Inicial (DD-MM-AAAA)"
              value={startDate}
              onChangeText={setStartDate}
              mode="outlined"
              placeholder="01-01-2024"
              style={styles.dateInput}
              outlineColor="#4CAF50"
              activeOutlineColor="#4CAF50"
              keyboardType="numeric"
            />
            <TextInput
              label="Data Final (DD-MM-AAAA)"
              value={endDate}
              onChangeText={setEndDate}
              mode="outlined"
              placeholder="31-12-2024"
              style={styles.dateInput}
              outlineColor="#4CAF50"
              activeOutlineColor="#4CAF50"
              keyboardType="numeric"
            />
            <Button
              mode="outlined"
              onPress={loadHistory}
              style={styles.filterButton}
              textColor="#4CAF50"
            >
              Aplicar Filtro
            </Button>
          </View>
        )}

        <Button
          mode="contained"
          icon="file-excel"
          onPress={handleDownloadExcel}
          style={styles.downloadButton}
          buttonColor="#4CAF50"
        >
          Baixar Relatório Excel
        </Button>

        <ScrollView
          style={styles.scrollView}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                view === 'daily' ? loadDailyReport() : loadHistory();
              }}
              colors={['#4CAF50']}
            />
          }
        >
          {view === 'daily' ? renderDailyView() : renderHistoryView()}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F5F5F5' },
  container: { flex: 1 },
  segmented: { margin: 16 },
  scrollView: { flex: 1 },
  card: { margin: 16, marginTop: 8 },
  farmTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 8,
  },
  talhaoCard: {
    margin: 16,
    marginTop: 8,
    elevation: 2,
  },
  talhaoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#4CAF50',
  },
  section: {
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  subItem: {
    paddingVertical: 6,
    paddingLeft: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#4CAF50',
    marginBottom: 8,
  },
  subItemTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  subItemText: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  fotosContainer: {
    marginTop: 8,
  },
  fotoItem: {
    marginRight: 12,
    width: 180,
  },
  fotoImage: {
    width: 180,
    height: 135,
    borderRadius: 8,
    backgroundColor: '#E0E0E0',
  },
  fotoDate: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  fotoGps: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  summaryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 16,
    gap: 8,
  },
  chip: {
    backgroundColor: '#E8F5E9',
  },
  chipText: {
    fontSize: 12,
    color: '#2E7D32',
  },
  totalSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 2,
    borderTopColor: '#4CAF50',
    backgroundColor: '#F1F8F4',
    padding: 12,
    borderRadius: 8,
  },
  totalTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2E7D32',
    marginBottom: 8,
  },
  totalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#C8E6C9',
  },
  totalProduto: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  totalValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2E7D32',
    textAlign: 'right',
  },
  item: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#E0E0E0' },
  itemTitle: { fontSize: 16, fontWeight: '500', color: '#333' },
  itemSubtitle: { fontSize: 14, color: '#666', marginTop: 2 },
  itemLocation: { fontSize: 13, color: '#4CAF50', marginTop: 4, fontWeight: '500' },
  emptyText: { fontSize: 14, color: '#999', textAlign: 'center', paddingVertical: 16 },
  downloadButton: {
    margin: 16,
    marginTop: 8,
    marginBottom: 8,
  },
  dateFilters: {
    padding: 16,
    paddingTop: 8,
    paddingBottom: 8,
    gap: 12,
  },
  dateInput: {
    backgroundColor: '#fff',
  },
  filterButton: {
    marginTop: 4,
    borderColor: '#4CAF50',
  },
});

export default RelatoriosScreen;
