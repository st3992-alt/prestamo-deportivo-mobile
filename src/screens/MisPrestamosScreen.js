
import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  FlatList,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { apiFetch } from '../services/api';

export default function MisPrestamosScreen() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  const cargarPrestamos = useCallback(async () => {
    try {
      setLoading(true);

      const response = await apiFetch('/api/sports/loans');

      setLoans(Array.isArray(response) ? response : []);
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarPrestamos();
    }, [cargarPrestamos])
  );

  function renderItem({ item }) {
    return (
      <View style={styles.card}>
        <Text style={styles.name}>
          {item.item || 'Material no disponible'}
        </Text>

        <Text style={styles.detail}>
          Código: {item.codigo || 'No disponible'}
        </Text>

        <Text style={styles.detail}>
          Deporte: {item.deporte || 'No disponible'}
        </Text>

        <Text style={styles.detail}>
          Cantidad: {item.cantidad}
        </Text>

        <Text style={styles.detail}>
          Actividad: {item.canchaOActividad || 'No especificada'}
        </Text>

        <Text style={styles.detail}>
          Hora de salida: {item.horaSalida
            ? new Date(item.horaSalida).toLocaleString()
            : 'No disponible'}
        </Text>

        <Text
          style={[
            styles.status,
            item.estatus === 'ACTIVO'
              ? styles.active
              : styles.finished,
          ]}
        >
          Estado: {item.estatus || 'No especificado'}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mis préstamos</Text>

      {loading ? (
        <Text>Cargando préstamos...</Text>
      ) : (
        <FlatList
          data={loans}
          keyExtractor={(item) => String(item.loanId)}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text>No tienes préstamos registrados.</Text>
          }
          refreshing={loading}
          onRefresh={cargarPrestamos}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    padding: 18,
  },
  title: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#172554',
    marginBottom: 18,
  },
  list: {
    paddingBottom: 25,
  },
  card: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 10,
    marginBottom: 15,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#172554',
    marginBottom: 10,
  },
  detail: {
    color: '#475569',
    marginBottom: 7,
  },
  status: {
    fontWeight: 'bold',
    marginTop: 8,
  },
  active: {
    color: '#2563eb',
  },
  finished: {
    color: '#16a34a',
  },
});
