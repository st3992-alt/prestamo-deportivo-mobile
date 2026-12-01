
import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from 'react-native';

import Input from '../components/Input';
import Button from '../components/Button';
import Screen from '../components/Screen';
import { useAuth } from '../context/AuthContext';

export default function RegistroScreen({ navigation }) {
  const [form, setForm] = useState({
    nombre: '',
    matricula: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  function handleChange(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleRegister() {
    if (Object.values(form).some((value) => !value.trim())) {
      Alert.alert('Atención', 'Todos los campos son obligatorios.');
      return;
    }

    if (form.password.length < 8) {
      Alert.alert(
        'Contraseña inválida',
        'La contraseña debe tener mínimo 8 caracteres.'
      );
      return;
    }

    if (form.password !== form.confirmPassword) {
      Alert.alert(
        'Contraseñas diferentes',
        'Las contraseñas no coinciden. Verifica que sean iguales.'
      );
      return;
    }

    try {
      setLoading(true);

      await register({
        nombre: form.nombre.trim(),
        matricula: form.matricula.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        rol: 'USER',
      });

      Alert.alert(
        'Registro exitoso',
        'Tu cuenta se creó correctamente. Ya puedes iniciar sesión.',
        [
          {
            text: 'Aceptar',
            onPress: () => navigation.navigate('Login'),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error de registro', error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <View style={styles.card}>
        <Text style={styles.title}>Registro de usuario</Text>

        <Input
          label="Nombre completo"
          value={form.nombre}
          onChangeText={(value) => handleChange('nombre', value)}
          placeholder="Ingresa tu nombre"
        />

        <Input
          label="Matrícula"
          value={form.matricula}
          onChangeText={(value) => handleChange('matricula', value)}
          placeholder="Ingresa tu matrícula"
        />

        <Input
          label="Correo electrónico"
          value={form.email}
          onChangeText={(value) => handleChange('email', value)}
          placeholder="correo@ejemplo.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Input
          label="Contraseña"
          value={form.password}
          onChangeText={(value) => handleChange('password', value)}
          placeholder="Crea una contraseña"
          secureTextEntry
        />

        <Input
          label="Confirmar contraseña"
          value={form.confirmPassword}
          onChangeText={(value) =>
            handleChange('confirmPassword', value)
          }
          placeholder="Repite tu contraseña"
          secureTextEntry
        />

        <Button
          title={loading ? 'Registrando...' : 'Crear cuenta'}
          onPress={handleRegister}
          disabled={loading}
        />

        <TouchableOpacity
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.link}>
            Volver al inicio de sesión
          </Text>
        </TouchableOpacity>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    padding: 25,
    borderRadius: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#172554',
    textAlign: 'center',
    marginBottom: 25,
  },
  link: {
    color: '#2563eb',
    textAlign: 'center',
    marginTop: 20,
  },
});
