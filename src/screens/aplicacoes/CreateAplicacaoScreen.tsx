import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Snackbar, RadioButton, Text } from 'react-native-paper';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FazendasStackParamList } from '../../navigation/types';
import { aplicacaoService } from '../../services/aplicacaoService';
import { getErrorMessage } from '../../services/api';
import { getTodayISO } from '../../utils/dateUtils';

type NavigationProp = NativeStackNavigationProp<FazendasStackParamList, 'CreateAplicacao'>;
type RoutePropType = RouteProp<FazendasStackParamList, 'CreateAplicacao'>;

const CreateAplicacaoScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RoutePropType>();
  const talhaoId = route.params?.talhaoId || '';
  const [tipo, setTipo] = useState<'herbicida' | 'fungicida' | 'inseticida'>('herbicida');
  const [produto, setProduto] = useState('');
  const [dosagem, setDosagem] = useState('');
  const [areaAplicada, setAreaAplicada] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async () => {
    if (!talhaoId || !produto || !dosagem || !areaAplicada) {
      setError('Preencha todos os campos');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await aplicacaoService.create({
        talhaoId,
        data: getTodayISO(),
        tipo,
        produto,
        dosagem,
        area_aplicada_ha: parseFloat(areaAplicada),
      });
      setSuccess('Aplicacao registrada!');
      setTimeout(() => navigation.goBack(), 1000);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Tipo *</Text>
        <RadioButton.Group onValueChange={value => setTipo(value as any)} value={tipo}>
          <View style={styles.radioContainer}>
            <RadioButton.Item label="Herbicida" value="herbicida" />
            <RadioButton.Item label="Fungicida" value="fungicida" />
            <RadioButton.Item label="Inseticida" value="inseticida" />
          </View>
        </RadioButton.Group>
        <TextInput label="Produto *" value={produto} onChangeText={setProduto} mode="outlined" style={styles.input} outlineColor="#4CAF50" activeOutlineColor="#4CAF50" placeholder="Roundup Original DI" />
        <TextInput label="Dosagem *" value={dosagem} onChangeText={setDosagem} mode="outlined" style={styles.input} outlineColor="#4CAF50" activeOutlineColor="#4CAF50" placeholder="2.5 L/ha" />
        <TextInput label="Area Aplicada (ha) *" value={areaAplicada} onChangeText={setAreaAplicada} mode="outlined" keyboardType="decimal-pad" style={styles.input} outlineColor="#4CAF50" activeOutlineColor="#4CAF50" />
        <Button mode="contained" onPress={handleSubmit} loading={loading} disabled={loading} style={styles.button} buttonColor="#4CAF50">Salvar</Button>
      </ScrollView>
      <Snackbar visible={!!error} onDismiss={() => setError('')} duration={4000}>{error}</Snackbar>
      <Snackbar visible={!!success} onDismiss={() => setSuccess('')} duration={2000}>{success}</Snackbar>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { flex: 1, padding: 16 },
  input: { marginBottom: 16, backgroundColor: '#fff' },
  button: { marginTop: 8, paddingVertical: 8 },
  label: { fontSize: 14, color: '#666', marginBottom: 8, marginTop: 8 },
  radioContainer: { marginBottom: 16 },
});

export default CreateAplicacaoScreen;
