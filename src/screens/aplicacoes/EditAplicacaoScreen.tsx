import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { TextInput, Button, Snackbar, RadioButton, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { aplicacaoService } from '../../services/aplicacaoService';
import { useData } from '../../contexts/DataContext';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { FazendasStackParamList } from '../../navigation/types';
import { format } from 'date-fns';
import LoadingSpinner from '../../components/LoadingSpinner';

type EditAplicacaoScreenNavigationProp = NativeStackNavigationProp<FazendasStackParamList, 'EditAplicacao'>;
type EditAplicacaoScreenRouteProp = RouteProp<FazendasStackParamList, 'EditAplicacao'>;

interface EditAplicacaoScreenProps {
  navigation: EditAplicacaoScreenNavigationProp;
  route: EditAplicacaoScreenRouteProp;
}

const EditAplicacaoScreen: React.FC<EditAplicacaoScreenProps> = ({ navigation, route }) => {
  const { aplicacaoId } = route.params;
  const { triggerRefresh } = useData();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState('');
  const [tipo, setTipo] = useState<'herbicida' | 'fungicida' | 'inseticida'>('herbicida');
  const [produto, setProduto] = useState('');
  const [dosagem, setDosagem] = useState('');
  const [areaAplicadaHa, setAreaAplicadaHa] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadAplicacao();
  }, [aplicacaoId]);

  const loadAplicacao = async () => {
    try {
      const aplicacao = await aplicacaoService.getAplicacao(aplicacaoId);
      setData(format(new Date(aplicacao.data), 'yyyy-MM-dd'));
      setTipo(aplicacao.tipo);
      setProduto(aplicacao.produto);
      setDosagem(aplicacao.dosagem.toString());
      setAreaAplicadaHa(aplicacao.area_aplicada_ha.toString());
    } catch (error: any) {
      console.error('Erro ao carregar aplicação:', error);
      setError('Erro ao carregar aplicação');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!data || !produto || !dosagem || !areaAplicadaHa) {
      setError('Preencha todos os campos');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const dataISO = new Date(data + 'T12:00:00.000Z').toISOString();
      
      await aplicacaoService.updateAplicacao(aplicacaoId, {
        data: dataISO,
        tipo,
        produto,
        dosagem: parseFloat(dosagem),
        area_aplicada_ha: parseFloat(areaAplicadaHa),
      });
      setSuccess('Aplicação atualizada com sucesso!');
      triggerRefresh();
      setTimeout(() => navigation.goBack(), 1500);
    } catch (error: any) {
      console.error('Erro ao atualizar aplicação:', error);
      setError(error.response?.data?.message || error.message || 'Erro ao atualizar aplicação');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Confirmar Exclusão',
      'Deseja realmente excluir esta aplicação?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: confirmDelete },
      ]
    );
  };

  const confirmDelete = async () => {
    setSaving(true);
    try {
      await aplicacaoService.deleteAplicacao(aplicacaoId);
      triggerRefresh();
      navigation.goBack();
    } catch (error: any) {
      setError('Erro ao excluir aplicação');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.label}>Tipo *</Text>
          <RadioButton.Group onValueChange={value => setTipo(value as any)} value={tipo}>
            <View style={styles.radioContainer}>
              <RadioButton.Item label="Herbicida" value="herbicida" />
              <RadioButton.Item label="Fungicida" value="fungicida" />
              <RadioButton.Item label="Inseticida" value="inseticida" />
            </View>
          </RadioButton.Group>
          
          <TextInput
            label="Data (AAAA-MM-DD)"
            value={data}
            onChangeText={setData}
            mode="outlined"
            placeholder="2024-01-15"
            style={styles.input}
            outlineColor="#4CAF50"
            activeOutlineColor="#4CAF50"
            disabled={saving}
          />
          <TextInput
            label="Produto *"
            value={produto}
            onChangeText={setProduto}
            mode="outlined"
            style={styles.input}
            outlineColor="#4CAF50"
            activeOutlineColor="#4CAF50"
            placeholder="Glifosato"
            disabled={saving}
          />
          <TextInput
            label="Dosagem (L/ha ou kg/ha) *"
            value={dosagem}
            onChangeText={setDosagem}
            mode="outlined"
            keyboardType="decimal-pad"
            style={styles.input}
            outlineColor="#4CAF50"
            activeOutlineColor="#4CAF50"
            placeholder="2.5"
            disabled={saving}
          />
          <TextInput
            label="Área Aplicada (ha) *"
            value={areaAplicadaHa}
            onChangeText={setAreaAplicadaHa}
            mode="outlined"
            keyboardType="decimal-pad"
            style={styles.input}
            outlineColor="#4CAF50"
            activeOutlineColor="#4CAF50"
            placeholder="10.5"
            disabled={saving}
          />
          <Button mode="contained" onPress={handleSave} loading={saving} disabled={saving} style={styles.button} buttonColor="#4CAF50">
            Salvar Alterações
          </Button>
          <Button mode="outlined" onPress={handleDelete} disabled={saving} style={styles.deleteButton} textColor="#F44336">
            Excluir Aplicação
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
  button: { marginTop: 8, paddingVertical: 8 },
  deleteButton: { marginTop: 16, paddingVertical: 8, borderColor: '#F44336' },
  label: { fontSize: 14, color: '#666', marginBottom: 8, marginTop: 8 },
  radioContainer: { marginBottom: 16 },
});

export default EditAplicacaoScreen;
