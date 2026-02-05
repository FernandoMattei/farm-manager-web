import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Snackbar, RadioButton, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { plantioService } from '../../services/plantioService';
import { useData } from '../../contexts/DataContext';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { FazendasStackParamList } from '../../navigation/types';
import { format } from 'date-fns';

type PlantioFormScreenNavigationProp = NativeStackNavigationProp<FazendasStackParamList, 'PlantioForm'>;
type PlantioFormScreenRouteProp = RouteProp<FazendasStackParamList, 'PlantioForm'>;

interface PlantioFormScreenProps {
  navigation: PlantioFormScreenNavigationProp;
  route: PlantioFormScreenRouteProp;
}

const PlantioFormScreen: React.FC<PlantioFormScreenProps> = ({ navigation, route }) => {
  const { talhaoId } = route.params;
  const { triggerRefresh } = useData();
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [cultura, setCultura] = useState<'soja' | 'milho'>('soja');
  const [cultivar, setCultivar] = useState('');
  const [populacao, setPopulacao] = useState('');
  const [espacamento, setEspacamento] = useState('');
  const [aduboKgHa, setAduboKgHa] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSave = async () => {
    if (!data || !cultivar || !populacao || !espacamento) {
      setError('Preencha todos os campos');
      return;
    }

    setSaving(true);
    setError('');

    try {
      // Converte data para formato ISO (adiciona horário)
      const dataISO = new Date(data + 'T12:00:00.000Z').toISOString();
      
      await plantioService.createPlantio({
        talhaoId,
        data: dataISO,
        cultura,
        cultivar,
        populacao: parseInt(populacao),
        espacamento,  // Mantém como string
        aduboKgHa: aduboKgHa ? parseFloat(aduboKgHa) : undefined,
      });
      setSuccess('Plantio registrado com sucesso!');
      triggerRefresh();
      setTimeout(() => navigation.goBack(), 1500);
    } catch (error: any) {
      console.error('Erro ao criar plantio:', error);
      setError(error.response?.data?.message || error.message || 'Erro ao salvar plantio');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.label}>Cultura *</Text>
          <RadioButton.Group onValueChange={value => setCultura(value as 'soja' | 'milho')} value={cultura}>
            <View style={styles.radioContainer}>
              <RadioButton.Item label="Soja" value="soja" />
              <RadioButton.Item label="Milho" value="milho" />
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
            label="Cultivar"
            value={cultivar}
            onChangeText={setCultivar}
            mode="outlined"
            style={styles.input}
            outlineColor="#4CAF50"
            activeOutlineColor="#4CAF50"
            placeholder="BRS 1010 IPRO"
            disabled={saving}
          />
          <TextInput
            label="População (plantas/ha)"
            value={populacao}
            onChangeText={setPopulacao}
            mode="outlined"
            keyboardType="numeric"
            style={styles.input}
            outlineColor="#4CAF50"
            activeOutlineColor="#4CAF50"
            placeholder="300000"
            disabled={saving}
          />
          <TextInput
            label="Espaçamento"
            value={espacamento}
            onChangeText={setEspacamento}
            mode="outlined"
            keyboardType="decimal-pad"
            style={styles.input}
            outlineColor="#4CAF50"
            activeOutlineColor="#4CAF50"
            placeholder="0.5"
            disabled={saving}
          />
          <TextInput
            label="Adubo (kg/ha) - Opcional"
            value={aduboKgHa}
            onChangeText={setAduboKgHa}
            mode="outlined"
            keyboardType="decimal-pad"
            style={styles.input}
            outlineColor="#4CAF50"
            activeOutlineColor="#4CAF50"
            placeholder="350"
            disabled={saving}
          />
          <Button mode="contained" onPress={handleSave} loading={saving} disabled={saving} style={styles.button} buttonColor="#4CAF50">
            Registrar Plantio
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
  label: { fontSize: 14, color: '#666', marginBottom: 8, marginTop: 8 },
  radioContainer: { marginBottom: 16 },
});

export default PlantioFormScreen;
