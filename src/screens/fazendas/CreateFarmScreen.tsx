import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Snackbar } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FazendasStackParamList } from '../../navigation/types';
import { farmService } from '../../services/farmService';
import { useData } from '../../contexts/DataContext';
import { getErrorMessage } from '../../services/api';

type NavigationProp = NativeStackNavigationProp<FazendasStackParamList, 'CreateFarm'>;

const CreateFarmScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { refreshFarms } = useData();
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async () => {
    if (!name || !location) {
      setError('Preencha todos os campos');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await farmService.create({ name, location });
      await refreshFarms();
      setSuccess('Fazenda criada com sucesso!');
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
        <TextInput
          label="Nome da Fazenda *"
          value={name}
          onChangeText={setName}
          mode="outlined"
          style={styles.input}
          outlineColor="#4CAF50"
          activeOutlineColor="#4CAF50"
        />
        <TextInput
          label="Localizacao/Endereco *"
          value={location}
          onChangeText={setLocation}
          mode="outlined"
          multiline
          numberOfLines={3}
          style={styles.input}
          outlineColor="#4CAF50"
          activeOutlineColor="#4CAF50"
        />
        <Button mode="contained" onPress={handleSubmit} loading={loading} disabled={loading} style={styles.button} buttonColor="#4CAF50">
          Salvar
        </Button>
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
});

export default CreateFarmScreen;
