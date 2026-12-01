
import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

import Input from '../components/Input';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Atención', 'Completa todos los campos.');
      return;
    }

    try {
      setLoading(true);

      await login({
        email: email.trim().toLowerCase(),
        password,
      });
    } catch (error) {
      Alert.alert('Error de inicio de sesión', error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.card}>
        <Text style={styles.title}>Inicio de sesión</Text>

        <Text style={styles.subtitle}>
          Ingresa tus datos para continuar.
        </Text>

        <Input
          label="Correo electrónico"
          value={email}
          onChangeText={setEmail}
          placeholder="Ingresa tu correo electrónico"
          keyboardType="email-address"
          containerStyle={styles.inputContainer}
          labelStyle={styles.label}
        />

        <Input
          label="Contraseña"
          value={password}
          onChangeText={setPassword}
          placeholder="Ingresa tu contraseña"
          secureTextEntry
          containerStyle={styles.inputContainer}
          labelStyle={styles.label}
        />

        <Button
          title={loading ? 'Ingresando...' : 'Iniciar sesión'}
          onPress={handleLogin}
          disabled={loading}
          buttonStyle={styles.button}
        />

        <TouchableOpacity
          onPress={() => navigation.navigate('Registro')}
          activeOpacity={0.7}
        >
          <Text style={styles.link}>
            ¿No tienes cuenta? Regístrate
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 8,
  },
  card: {
    width: '100%',
    backgroundColor: '#fff',
    paddingHorizontal: 28,
    paddingVertical: 30,
    borderRadius: 15,
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#172554',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 30,
  },
  inputContainer: {
    marginBottom: 18,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  button: {
    marginTop: 8,
  },
  link: {
    color: '#2860e9',
    textAlign: 'center',
    marginTop: 25,
    fontSize: 15,
    fontWeight: 'bold',
  },
});
