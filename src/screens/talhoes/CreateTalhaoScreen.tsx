import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Snackbar, Text, Menu } from 'react-native-paper';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FazendasStackParamList } from '../../navigation/types';
import { talhaoService } from '../../services/talhaoService';
import { useData } from '../../contexts/DataContext';
import { getErrorMessage } from '../../services/api';

type NavigationProp = NativeStackNavigationProp<FazendasStackParamList, 'CreateTalhao'>;
type RoutePropType = RouteProp<FazendasStackParamList, 'CreateTalhao'>;

const CreateTalhaoScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RoutePropType>();
  const farmIdParam = route.params?.farmId;
  const { farms } = useData();
  const [farmId, setFarmId] = useState(farmIdParam || '');
  const [name, setName] = useState('');
  const [areaHa, setAreaHa] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [menuVisible, setMenuVisible] = useState(false);

  const handleSubmit = async () => {
    if (!farmId || !name || !areaHa || !latitude || !longitude) {
      setError('Preencha todos os campos');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await talhaoService.create({
        farmId,
        name,
        area_ha: parseFloat(areaHa),
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
      });
      setSuccess('Talhao criado com sucesso!');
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
        {!farmIdParam && (
          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Fazenda *</Text>
            <Menu
              visible={menuVisible}
              onDismiss={() => setMenuVisible(false)}
              anchor={
                <Button mode="outlined" onPress={() => setMenuVisible(true)} style={styles.menuButton}>
                  {farmId ? farms.find(f => f.id === farmId)?.name || 'Selecionar fazenda' : 'Selecionar fazenda'}
                </Button>
              }
            >
              {farms.map(farm => (
                <Menu.Item
                  key={farm.id}
                  onPress={() => {
                    setFarmId(farm.id);
                    setMenuVisible(false);
                  }}
                  title={farm.name}
                />
              ))}
            </Menu>
          </View>
        )}
        <TextInput label="Nome do Talhao *" value={name} onChangeText={setName} mode="outlined" style={styles.input} outlineColor="#4CAF50" activeOutlineColor="#4CAF50" />
        <TextInput label="Area (hectares) *" value={areaHa} onChangeText={setAreaHa} mode="outlined" keyboardType="decimal-pad" style={styles.input} outlineColor="#4CAF50" activeOutlineColor="#4CAF50" />
        <TextInput label="Latitude *" value={latitude} onChangeText={setLatitude} mode="outlined" keyboardType="decimal-pad" style={styles.input} outlineColor="#4CAF50" activeOutlineColor="#4CAF50" placeholder="-15.793889" />
        <TextInput label="Longitude *" value={longitude} onChangeText={setLongitude} mode="outlined" keyboardType="decimal-pad" style={styles.input} outlineColor="#4CAF50" activeOutlineColor="#4CAF50" placeholder="-47.882778" />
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
  pickerContainer: { marginBottom: 16 },
  menuButton: { marginBottom: 8 },
});

export default CreateTalhaoScreen;
