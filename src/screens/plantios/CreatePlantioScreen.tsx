import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Snackbar, RadioButton, Text } from 'react-native-paper';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FazendasStackParamList } from '../../navigation/types';
import { plantioService } from '../../services/plantioService';
import { getErrorMessage } from '../../services/api';
import { getTodayISO } from '../../utils/dateUtils';

type NavigationProp = NativeStackNavigationProp<FazendasStackParamList, 'CreatePlantio'>;
type RoutePropType = RouteProp<FazendasStackParamList, 'CreatePlantio'>;

const CreatePlantioScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RoutePropType>();
  const talhaoId = route.params?.talhaoId || '';
  const [cultura, setCultura] = useState<'soja' | 'milho'>('soja');
  const [cultivar, setCultivar] = useState('');
  const [populacao, setPopulacao] = useState('');
  const [espacamento, setEspacamento] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async () => {
    if (!talhaoId || !cultivar || !populacao || !espacamento) {
      setError('Preencha todos os campos');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await plantioService.create({
        talhaoId,
        data: getTodayISO(),
        cultura,
        cultivar,
        populacao: parseInt(populacao),
        espacamento: parseFloat(espacamento),
      });
      setSuccess('Plantio registrado!');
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
        <Text style={styles.label}>Cultura *</Text>
        <RadioButton.Group onValueChange={value => setCultura(value as 'soja' | 'milho')} value={cultura}>
          <View style={styles.radioContainer}>
            <RadioButton.Item label="Soja" value="soja" />
            <RadioButton.Item label="Milho" value="milho" />
          </View>
        </RadioButton.Group>
        <TextInput label="Cultivar *" value={cultivar} onChangeText={setCultivar} mode="outlined" style={styles.input} outlineColor="#4CAF50" activeOutlineColor="#4CAF50" placeholder="BRS 1010 IPRO" />
        <TextInput label="Populacao (plantas/ha) *" value={populacao} onChangeText={setPopulacao} mode="outlined" keyboardType="numeric" style={styles.input} outlineColor="#4CAF50" activeOutlineColor="#4CAF50" placeholder="300000" />
        <TextInput label="Espacamento *" value={espacamento} onChangeText={setEspacamento} mode="outlined" keyboardType="decimal-pad" style={styles.input} outlineColor="#4CAF50" activeOutlineColor="#4CAF50" placeholder="0.5" />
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

export default CreatePlantioScreen;
