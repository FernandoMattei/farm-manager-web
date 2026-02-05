import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Card, Text, FAB } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { farmService } from '../../services/farmService';
import { reportService } from '../../services/reportService';
import LoadingSpinner from '../../components/LoadingSpinner';
import { format } from 'date-fns';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainTabParamList } from '../../navigation/types';

type DashboardScreenNavigationProp = NativeStackNavigationProp<
  MainTabParamList,
  'Dashboard'
>;

interface DashboardScreenProps {
  navigation: DashboardScreenNavigationProp;
}

const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [farmsCount, setFarmsCount] = useState(0);
  const [todayActivities, setTodayActivities] = useState({ plantios: 0, aplicacoes: 0 });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [farms, dailyReport] = await Promise.all([
        farmService.getFarms(),
        reportService.getDailyReport(format(new Date(), 'yyyy-MM-dd')),
      ]);

      setFarmsCount(farms.length);
      setTodayActivities({
        plantios: dailyReport.plantios?.length || 0,
        aplicacoes: dailyReport.aplicacoes?.length || 0,
      });
    } catch (error) {
      console.error('Erro ao carregar dashboard:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4CAF50']} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Olá, {user?.name}!</Text>
          <Text style={styles.subtitle}>{user?.account?.nome}</Text>
        </View>

        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <MaterialIcons name="agriculture" size={40} color="#4CAF50" />
              <Text style={styles.statNumber}>{farmsCount}</Text>
              <Text style={styles.statLabel}>Fazendas</Text>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <MaterialIcons name="grass" size={40} color="#8BC34A" />
              <Text style={styles.statNumber}>{todayActivities.plantios}</Text>
              <Text style={styles.statLabel}>Plantios Hoje</Text>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <MaterialIcons name="opacity" size={40} color="#2196F3" />
              <Text style={styles.statNumber}>{todayActivities.aplicacoes}</Text>
              <Text style={styles.statLabel}>Aplicações Hoje</Text>
            </Card.Content>
          </Card>
        </View>

        <Card style={styles.quickAccessCard}>
          <Card.Title title="Acesso Rápido" titleStyle={styles.cardTitle} />
          <Card.Content>
            <View style={styles.quickAccessGrid}>
              <QuickAccessButton
                icon="agriculture"
                label="Fazendas"
                onPress={() => navigation.navigate('Fazendas')}
              />
              <QuickAccessButton
                icon="assessment"
                label="Relatórios"
                onPress={() => navigation.navigate('Relatorios')}
              />
              <QuickAccessButton
                icon="person"
                label="Perfil"
                onPress={() => navigation.navigate('Perfil')}
              />
            </View>
          </Card.Content>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

interface QuickAccessButtonProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  onPress: () => void;
}

const QuickAccessButton: React.FC<QuickAccessButtonProps> = ({ icon, label, onPress }) => (
  <Card style={styles.quickAccessButton} onPress={onPress}>
    <Card.Content style={styles.quickAccessContent}>
      <MaterialIcons name={icon} size={32} color="#4CAF50" />
      <Text style={styles.quickAccessLabel}>{label}</Text>
    </Card.Content>
  </Card>
);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  quickAccessCard: {
    marginTop: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  quickAccessGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickAccessButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  quickAccessContent: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  quickAccessLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
});

export default DashboardScreen;
