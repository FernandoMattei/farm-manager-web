import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Snackbar } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { PerfilStackParamList } from '../../navigation/types';
import { userService } from '../../services/userService';
import { getErrorMessage } from '../../services/api';

type NavigationProp = NativeStackNavigationProp<PerfilStackParamList, 'CreateUser'>;

const CreateUserScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async () => {
    if (!name || !email || !password || !confirmPassword) {
      setError('Preencha todos os campos');
      return;
    }

    if (password !== confirmPassword) {
      setError('As senhas nao coincidem');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter no minimo 6 caracteres');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await userService.create({ name, email, password });
      setSuccess('Operador adicionado!');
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
        <TextInput label="Nome *" value={name} onChangeText={setName} mode="outlined" style={styles.input} outlineColor="#4CAF50" activeOutlineColor="#4CAF50" />
        <TextInput label="Email *" value={email} onChangeText={setEmail} mode="outlined" keyboardType="email-address" autoCapitalize="none" style={styles.input} outlineColor="#4CAF50" activeOutlineColor="#4CAF50" />
        <TextInput label="Senha *" value={password} onChangeText={setPassword} mode="outlined" secureTextEntry style={styles.input} outlineColor="#4CAF50" activeOutlineColor="#4CAF50" />
        <TextInput label="Confirmar Senha *" value={confirmPassword} onChangeText={setConfirmPassword} mode="outlined" secureTextEntry style={styles.input} outlineColor="#4CAF50" activeOutlineColor="#4CAF50" />
        <Button mode="contained" onPress={handleSubmit} loading={loading} disabled={loading} style={styles.button} buttonColor="#4CAF50">Adicionar Operador</Button>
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

export default CreateUserScreen;
