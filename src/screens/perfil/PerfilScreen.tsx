import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, RefreshControl } from 'react-native';
import { Card, Text, Button, List, FAB, Dialog, Portal, TextInput, Snackbar } from 'react-native-paper';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';
import { userService } from '../../services/userService';
import { User } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';

const PerfilScreen: React.FC = () => {
  const { user, signOut, isAdmin } = useAuth();
  const insets = useSafeAreaInsets();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (isAdmin) {
      loadUsers();
    }
  }, [isAdmin]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await userService.getUsers();
      setUsers(data.filter((u) => u.id !== user?.id));
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleAddUser = async () => {
    if (!nome || !email || !senha) {
      setError('Preencha todos os campos');
      return;
    }

    try {
      await userService.createUser({ 
        name: nome, 
        email, 
        password: senha, 
        role: 'operador' 
      });
      setSuccess('Operador adicionado com sucesso!');
      setDialogVisible(false);
      setNome('');
      setEmail('');
      setSenha('');
      loadUsers();
    } catch (error: any) {
      setError(error.message || 'Erro ao adicionar operador');
    }
  };

  const handleDeleteUser = (userId: string, userName: string) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Tem certeza que deseja remover ${userName}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            try {
              await userService.deleteUser(userId);
              loadUsers();
            } catch (error) {
              console.error('Erro ao remover usuário:', error);
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert('Sair', 'Tem certeza que deseja sair?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', onPress: signOut, style: 'destructive' },
    ]);
  };

  if (loading && !isAdmin) {
    return <LoadingSpinner />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.container}
        refreshControl={
          isAdmin ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadUsers();
              }}
              colors={['#4CAF50']}
            />
          ) : undefined
        }
      >
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.name}>{user?.name}</Text>
            <Text style={styles.email}>{user?.email}</Text>
            <Text style={styles.role}>
              {user?.role === 'admin' ? 'Administrador' : 'Operador'}
            </Text>
            <Text style={styles.organization}>{user?.account?.nome}</Text>
          </Card.Content>
        </Card>

        {isAdmin && (
          <Card style={styles.card}>
            <Card.Title title="Operadores" />
            <Card.Content>
              {users.length === 0 ? (
                <Text style={styles.emptyText}>Nenhum operador cadastrado</Text>
              ) : (
                users.map((u) => (
                  <List.Item
                    key={u.id}
                    title={u.name}
                    description={u.email}
                    right={(props) => (
                      <Button
                        {...props}
                        onPress={() => handleDeleteUser(u.id, u.name)}
                        textColor="#F44336"
                      >
                        Remover
                      </Button>
                    )}
                  />
                ))
              )}
            </Card.Content>
          </Card>
        )}

        <Button
          mode="contained"
          onPress={handleLogout}
          style={styles.logoutButton}
          buttonColor="#F44336"
        >
          Sair
        </Button>
      </ScrollView>

      {isAdmin && (
        <>
          <FAB
            icon="account-plus"
            style={[styles.fab, { bottom: insets.bottom > 0 ? 90 + insets.bottom : 100 }]}
            onPress={() => setDialogVisible(true)}
          />
          <Portal>
            <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)}>
              <Dialog.Title>Adicionar Operador</Dialog.Title>
              <Dialog.Content>
                <TextInput
                  label="Nome"
                  value={nome}
                  onChangeText={setNome}
                  mode="outlined"
                  style={styles.input}
                />
                <TextInput
                  label="Email"
                  value={email}
                  onChangeText={setEmail}
                  mode="outlined"
                  keyboardType="email-address"
                  style={styles.input}
                />
                <TextInput
                  label="Senha"
                  value={senha}
                  onChangeText={setSenha}
                  mode="outlined"
                  secureTextEntry
                  style={styles.input}
                />
              </Dialog.Content>
              <Dialog.Actions>
                <Button onPress={() => setDialogVisible(false)}>Cancelar</Button>
                <Button onPress={handleAddUser}>Adicionar</Button>
              </Dialog.Actions>
            </Dialog>
          </Portal>
        </>
      )}

      <Snackbar visible={!!error} onDismiss={() => setError('')} duration={4000}>
        {error}
      </Snackbar>
      <Snackbar visible={!!success} onDismiss={() => setSuccess('')} duration={2000}>
        {success}
      </Snackbar>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F5F5F5' },
  container: { flex: 1 },
  card: { margin: 16, marginBottom: 8 },
  name: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  email: { fontSize: 16, color: '#666', marginTop: 4 },
  role: { fontSize: 14, color: '#4CAF50', marginTop: 8, fontWeight: 'bold' },
  organization: { fontSize: 14, color: '#999', marginTop: 4 },
  emptyText: { fontSize: 14, color: '#999', textAlign: 'center', paddingVertical: 16 },
  logoutButton: { margin: 16, marginTop: 8 },
  fab: { position: 'absolute', right: 16, bottom: 16, backgroundColor: '#4CAF50' },
  input: { marginBottom: 12 },
});

export default PerfilScreen;
