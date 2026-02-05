import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Button, TextInput } from 'react-native-paper';
import { reportService } from '../../services/reportService';
import { HistoryReport } from '../../types';
import { getErrorMessage } from '../../services/api';
import { formatDateForDisplay } from '../../utils/dateUtils';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const HistoryScreen: React.FC = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [report, setReport] = useState<HistoryReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await reportService.getHistory(startDate, endDate);
      setReport(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.title}>Filtros</Text>
            <TextInput label="Data Inicio (YYYY-MM-DD)" value={startDate} onChangeText={setStartDate} mode="outlined" style={styles.input} outlineColor="#4CAF50" activeOutlineColor="#4CAF50" />
            <TextInput label="Data Fim (YYYY-MM-DD)" value={endDate} onChangeText={setEndDate} mode="outlined" style={styles.input} outlineColor="#4CAF50" activeOutlineColor="#4CAF50" />
            <Button mode="contained" onPress={loadHistory} loading={loading} disabled={loading} buttonColor="#4CAF50">Buscar Historico</Button>
          </Card.Content>
        </Card>

        {error && (
          <Card style={styles.errorCard}>
            <Card.Content>
              <Text style={styles.errorText}>{error}</Text>
            </Card.Content>
          </Card>
        )}

        {report && report.activities && report.activities.length > 0 ? (
          report.activities.map((activity, idx) => (
            <Card key={idx} style={styles.activityCard}>
              <Card.Content>
                <Text style={styles.activityType}>{activity.type === 'plantio' ? 'Plantio' : 'Aplicacao'}</Text>
                <Text style={styles.activityDate}>{formatDateForDisplay(activity.date)}</Text>
              </Card.Content>
            </Card>
          ))
        ) : report ? (
          <EmptyState message="Nenhuma atividade encontrada" />
        ) : null}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { flex: 1, padding: 16 },
  card: { marginBottom: 16, elevation: 2 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  input: { marginBottom: 16, backgroundColor: '#fff' },
  errorCard: { marginBottom: 16, backgroundColor: '#FFEBEE', elevation: 2 },
  errorText: { color: '#F44336', fontSize: 14 },
  activityCard: { marginBottom: 12, elevation: 1 },
  activityType: { fontSize: 16, fontWeight: '600', color: '#333' },
  activityDate: { fontSize: 14, color: '#666', marginTop: 4 },
});

export default HistoryScreen;
