import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Snackbar, SegmentedButtons } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { aplicacaoService } from '../../services/aplicacaoService';
import { useData } from '../../contexts/DataContext';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { FazendasStackParamList } from '../../navigation/types';
import { format } from 'date-fns';

type AplicacaoFormScreenNavigationProp = NativeStackNavigationProp<FazendasStackParamList, 'AplicacaoForm'>;
type AplicacaoFormScreenRouteProp = RouteProp<FazendasStackParamList, 'AplicacaoForm'>;

interface AplicacaoFormScreenProps {
  navigation: AplicacaoFormScreenNavigationProp;
  route: AplicacaoFormScreenRouteProp;
}

const AplicacaoFormScreen: React.FC<AplicacaoFormScreenProps> = ({ navigation, route }) => {
  const { talhaoId } = route.params;
  const { triggerRefresh } = useData();
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [tipo, setTipo] = useState<'herbicida' | 'fungicida' | 'inseticida'>('herbicida');
  const [produto, setProduto] = useState('');
  const [dosagem, setDosagem] = useState('');
  const [areaAplicada, setAreaAplicada] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSave = async () => {
    if (!data || !produto || !dosagem || !areaAplicada) {
      setError('Preencha todos os campos');
      return;
    }

    setSaving(true);
    setError('');

    try {
      // Converte data para formato ISO (adiciona horário)
      const dataISO = new Date(data + 'T12:00:00.000Z').toISOString();
      
      await aplicacaoService.createAplicacao({
        talhaoId,
        data: dataISO,
        tipo,
        produto,
        dosagem: parseFloat(dosagem),
        area_aplicada_ha: parseFloat(areaAplicada),
      });
      setSuccess('Aplicação registrada com sucesso!');
      triggerRefresh();
      setTimeout(() => navigation.goBack(), 1500);
    } catch (error: any) {
      console.error('Erro ao criar aplicação:', error);
      setError(error.response?.data?.message || error.message || 'Erro ao salvar aplicação');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <TextInput
            label="Data (AAAA-MM-DD)"
            value={data}
            onChangeText={setData}
            mode="outlined"
            placeholder="2024-01-15"
            style={styles.input}
            disabled={saving}
          />
          <SegmentedButtons
            value={tipo}
            onValueChange={(value) => setTipo(value as any)}
            buttons={[
              { value: 'herbicida', label: 'Herbicida' },
              { value: 'fungicida', label: 'Fungicida' },
              { value: 'inseticida', label: 'Inseticida' },
            ]}
            style={styles.segmented}
          />
          <TextInput
            label="Produto"
            value={produto}
            onChangeText={setProduto}
            mode="outlined"
            style={styles.input}
            disabled={saving}
          />
          <TextInput
            label="Dosagem (L/ha ou kg/ha)"
            value={dosagem}
            onChangeText={setDosagem}
            mode="outlined"
            keyboardType="decimal-pad"
            placeholder="2.5"
            style={styles.input}
            outlineColor="#4CAF50"
            activeOutlineColor="#4CAF50"
            disabled={saving}
          />
          <TextInput
            label="Área Aplicada (ha)"
            value={areaAplicada}
            onChangeText={setAreaAplicada}
            mode="outlined"
            keyboardType="decimal-pad"
            style={styles.input}
            disabled={saving}
          />
          <Button mode="contained" onPress={handleSave} loading={saving} disabled={saving} style={styles.button} buttonColor="#4CAF50">
            Registrar Aplicação
          </Button>
        </ScrollView>
        <Snackbar visible={!!error} onDismiss={() => setError('')} duration={4000}>{error}</Snackbar>
        <Snackbar visible={!!success} onDismiss={() => setSuccess('')} duration={1500}>{success}</Snackbar>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1 },
  content: { padding: 16 },
  input: { marginBottom: 16, backgroundColor: '#fff' },
  segmented: { marginBottom: 16 },
  button: { marginTop: 8, paddingVertical: 8 },
});

export default AplicacaoFormScreen;
