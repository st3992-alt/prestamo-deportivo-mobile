
import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  FlatList,
  Image,
  TextInput,
  Pressable,
  Modal,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

import { Picker } from '@react-native-picker/picker';
import { useFocusEffect } from '@react-navigation/native';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';

// Fotografías del inventario
const imagenes = {
  ajedrez: require('../../assets/Ajedrez.jpg'),
  petos: require('../../assets/Petos.jpg'),
  conos: require('../../assets/Conos.jpg'),
  futbol: require('../../assets/balon-futbol.jpg'),
  basquetbol: require('../../assets/balon-basquetbol.jpg'),
  voleibol: require('../../assets/balon-voleibol.jpg'),
  red: require('../../assets/Red_Voleibol.jpg'),
  raqueta: require('../../assets/Raqueta.jpg'),
  pelotas: require('../../assets/Pelotas.jpg'),
  guante: require('../../assets/Guante_Beisbol.jpg'),
  bate: require('../../assets/Bate.jpg'),
  silbato: require('../../assets/Silbato.jpg'),
  cronometro: require('../../assets/Cronometro.jpg'),
};

// Normaliza los textos para reconocer palabras aunque tengan acentos
function normalizar(texto = '') {
  return String(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// Identifica la imagen según el nombre y la disciplina del material
function obtenerImagen(nombre = '', deporte = '') {
  const texto = normalizar(nombre);
  const disciplina = normalizar(deporte);

  // Ajedrez
  if (
    texto.includes('ajedrez') ||
    texto.includes('tablero') ||
    texto.includes('pieza de ajedrez')
  ) {
    return imagenes.ajedrez;
  }

  // Petos
  if (
    texto.includes('peto') ||
    texto.includes('chaleco deportivo')
  ) {
    return imagenes.petos;
  }

  // Conos
  if (texto.includes('cono')) {
    return imagenes.conos;
  }

  // Red o malla de voleibol
  if (
    (texto.includes('red') || texto.includes('malla')) &&
    (
      disciplina.includes('voleibol') ||
      disciplina.includes('volleyball') ||
      texto.includes('voleibol')
    )
  ) {
    return imagenes.red;
  }

  // Guantes de béisbol
  if (texto.includes('guante')) {
    return imagenes.guante;
  }

  // Bates de béisbol
  if (texto.includes('bate')) {
    return imagenes.bate;
  }

  // Raquetas
  if (texto.includes('raqueta')) {
    return imagenes.raqueta;
  }

  // Silbatos
  if (texto.includes('silbato')) {
    return imagenes.silbato;
  }

  // Cronómetros
  if (
    texto.includes('cronometro') ||
    texto.includes('temporizador')
  ) {
    return imagenes.cronometro;
  }

  // Balones y pelotas de fútbol
  if (
    texto.includes('futbol') ||
    texto.includes('soccer')
  ) {
    return imagenes.futbol;
  }

  // Balones y pelotas de básquetbol
  if (
    texto.includes('basquet') ||
    texto.includes('basket')
  ) {
    return imagenes.basquetbol;
  }

  // Balones y pelotas de voleibol
  if (
    texto.includes('voleibol') ||
    texto.includes('volleyball')
  ) {
    return imagenes.voleibol;
  }

  // Pelotas de béisbol
  if (
    texto.includes('beisbol') ||
    texto.includes('baseball')
  ) {
    return imagenes.pelotas;
  }

  // Material genérico: utiliza la disciplina para identificar el balón
  const esBalonOPelota =
    texto.includes('balon') ||
    texto.includes('pelota') ||
    texto.includes('esferico');

  if (esBalonOPelota) {
    if (
      disciplina.includes('futbol') ||
      disciplina.includes('soccer')
    ) {
      return imagenes.futbol;
    }

    if (
      disciplina.includes('basquet') ||
      disciplina.includes('basket')
    ) {
      return imagenes.basquetbol;
    }

    if (
      disciplina.includes('voleibol') ||
      disciplina.includes('volleyball')
    ) {
      return imagenes.voleibol;
    }

    if (
      disciplina.includes('beisbol') ||
      disciplina.includes('baseball')
    ) {
      return imagenes.pelotas;
    }

    return imagenes.pelotas;
  }

  // Si no se encuentra coincidencia, no asigna una imagen incorrecta
  return null;
}

export default function InventarioScreen() {
  const { user } = useAuth();

  const [items, setItems] = useState([]);
  const [deportes, setDeportes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [busqueda, setBusqueda] = useState('');
  const [deporte, setDeporte] = useState('');
  const [disponibilidad, setDisponibilidad] = useState('');

  const [itemSeleccionado, setItemSeleccionado] = useState(null);
  const [cantidad, setCantidad] = useState('1');
  const [canchaOActividad, setCanchaOActividad] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Cargar materiales y disciplinas desde la API
  const cargarInventario = useCallback(async () => {
    try {
      setLoading(true);

      const [respuestaItems, respuestaDeportes] = await Promise.all([
        apiFetch('/api/sports/items'),
        apiFetch('/api/sports/items/sports'),
      ]);

      setItems(
        Array.isArray(respuestaItems)
          ? respuestaItems
          : respuestaItems.items || []
      );

      setDeportes(
        Array.isArray(respuestaDeportes)
          ? respuestaDeportes
          : []
      );
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarInventario();
    }, [cargarInventario])
  );

  // Abrir formulario de préstamo
  function abrirFormulario(item) {
    setItemSeleccionado(item);
    setCantidad('1');
    setCanchaOActividad('');
  }

  // Cerrar formulario
  function cerrarFormulario() {
    if (enviando) return;

    setItemSeleccionado(null);
    setCantidad('1');
    setCanchaOActividad('');
  }

  // Enviar solicitud de préstamo
  async function solicitarPrestamo() {
    if (!itemSeleccionado) return;

    const cantidadNumero = Number(cantidad);
    const itemId = itemSeleccionado.id || itemSeleccionado._id;

    if (
      !Number.isInteger(cantidadNumero) ||
      cantidadNumero < 1 ||
      cantidadNumero > itemSeleccionado.disponibles
    ) {
      Alert.alert(
        'Cantidad no válida',
        'La cantidad debe ser mayor que cero y no superar las unidades disponibles.'
      );
      return;
    }

    if (!canchaOActividad.trim()) {
      Alert.alert(
        'Dato obligatorio',
        'Debes indicar la cancha o actividad.'
      );
      return;
    }

    if (!user?.id || !itemId) {
      Alert.alert(
        'Error',
        'No se pudo identificar al usuario o al material.'
      );
      return;
    }

    try {
      setEnviando(true);

      await apiFetch('/api/sports/loans', {
        method: 'POST',
        body: JSON.stringify({
          itemId,
          userId: user.id,
          cantidad: cantidadNumero,
          canchaOActividad: canchaOActividad.trim(),
        }),
      });

      setItemSeleccionado(null);
      setCantidad('1');
      setCanchaOActividad('');

      Alert.alert(
        'Solicitud enviada',
        '¡Tu solicitud de préstamo fue registrada correctamente!'
      );

      await cargarInventario();
    } catch (error) {
      if (error.message.includes('OUT_OF_STOCK')) {
        Alert.alert(
          'Sin existencias',
          'No hay unidades disponibles de este material deportivo.'
        );
      } else {
        Alert.alert('Error', error.message);
      }
    } finally {
      setEnviando(false);
    }
  }

  // Aplicar filtros de búsqueda, disciplina y disponibilidad
  const itemsFiltrados = items.filter((item) => {
    const nombre = (item.nombre || '').toLowerCase();
    const codigo = (item.codigo || '').toLowerCase();
    const textoBusqueda = busqueda.toLowerCase().trim();

    const coincideBusqueda =
      nombre.includes(textoBusqueda) ||
      codigo.includes(textoBusqueda);

    const coincideDeporte =
      !deporte || item.deporte === deporte;

    const coincideDisponibilidad =
      disponibilidad === ''
        ? true
        : disponibilidad === 'true'
          ? item.disponibles > 0
          : item.disponibles <= 0;

    return (
      coincideBusqueda &&
      coincideDeporte &&
      coincideDisponibilidad
    );
  });

  // Mostrar cada material
  function renderItem({ item }) {
    const disponible = item.disponibles > 0;
    const estado = (item.estadoFisico || 'SIN REGISTRAR').toUpperCase();

    // Busca la imagen usando el nombre y la disciplina
    const imagen = obtenerImagen(item.nombre, item.deporte);

    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <Text style={styles.codigo}>
            {item.codigo || 'Sin código'}
          </Text>

          <View
            style={[
              styles.estadoBadge,
              estado === 'BUENO' || estado === 'NUEVO'
                ? styles.estadoBueno
                : styles.estadoOtro,
            ]}
          >
            <Text style={styles.estadoTexto}>{estado}</Text>
          </View>
        </View>

        <View style={styles.imageContainer}>
          {imagen ? (
            <Image
              source={imagen}
              style={styles.image}
              resizeMode="contain"
            />
          ) : (
            <Text style={styles.imagePlaceholder}>
              Material deportivo
            </Text>
          )}
        </View>

        <Text style={styles.itemName}>
          {item.nombre || 'Material deportivo'}
        </Text>

        <Text style={styles.deporteTexto}>
          Disciplina: {item.deporte || 'No especificada'}
        </Text>

        <Text style={styles.quantity}>
          {item.disponibles ?? 0}
        </Text>

        <Text style={styles.quantityLabel}>
          Unidades disponibles
        </Text>

        <Pressable
          style={[
            styles.loanButton,
            !disponible && styles.loanButtonDisabled,
          ]}
          disabled={!disponible}
          onPress={() => abrirFormulario(item)}
        >
          <Text style={styles.loanButtonText}>
            {disponible ? 'Solicitar préstamo' : 'No disponible'}
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={itemsFiltrados}
        keyExtractor={(item) => String(item.id || item._id)}
        renderItem={renderItem}
        numColumns={1}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>
              INVENTARIO DE MATERIAL DEPORTIVO
            </Text>

            <Text style={styles.subtitle}>
              Consulta y solicita el material disponible
            </Text>

            <Text style={styles.sectionTitle}>
              Encuentra tu material deportivo
            </Text>

            <Text style={styles.label}>
              Buscar material
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Nombre o código del material"
              value={busqueda}
              onChangeText={setBusqueda}
            />

            <Text style={styles.label}>
              Disciplina deportiva
            </Text>

            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={deporte}
                onValueChange={setDeporte}
              >
                <Picker.Item
                  label="Todas las disciplinas"
                  value=""
                />

                {deportes.map((nombre) => (
                  <Picker.Item
                    key={nombre}
                    label={nombre}
                    value={nombre}
                  />
                ))}
              </Picker>
            </View>

            <Text style={styles.label}>
              Disponibilidad
            </Text>

            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={disponibilidad}
                onValueChange={setDisponibilidad}
              >
                <Picker.Item label="Todas" value="" />
                <Picker.Item label="Disponible" value="true" />
                <Picker.Item label="No disponible" value="false" />
              </Picker>
            </View>

            <Text style={styles.resultsTitle}>
              Material deportivo
            </Text>

            {loading && (
              <ActivityIndicator
                size="large"
                color="#2563eb"
                style={styles.loader}
              />
            )}
          </View>
        }
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.empty}>
              No hay artículos que coincidan con tu búsqueda.
            </Text>
          ) : null
        }
        refreshing={loading}
        onRefresh={cargarInventario}
      />

      {/* Ventana para solicitar préstamo */}
      <Modal
        visible={!!itemSeleccionado}
        transparent
        animationType="slide"
        onRequestClose={cerrarFormulario}
      >
        <View style={styles.modalOverlay}>
          <ScrollView
            contentContainerStyle={styles.modalScroll}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>
                Solicitar préstamo
              </Text>

              <Text style={styles.modalInfo}>
                Material: {itemSeleccionado?.nombre}
              </Text>

              <Text style={styles.modalInfo}>
                Deporte: {itemSeleccionado?.deporte}
              </Text>

              <Text style={styles.modalInfo}>
                Unidades disponibles: {itemSeleccionado?.disponibles}
              </Text>

              <Text style={styles.label}>
                Cantidad solicitada
              </Text>

              <TextInput
                style={styles.input}
                value={cantidad}
                onChangeText={setCantidad}
                keyboardType="number-pad"
                placeholder="Cantidad"
              />

              <Text style={styles.label}>
                Cancha o actividad
              </Text>

              <TextInput
                style={styles.input}
                value={canchaOActividad}
                onChangeText={setCanchaOActividad}
                placeholder="Ej. Cancha 2 - Torneo"
              />

              <Pressable
                style={[
                  styles.confirmButton,
                  enviando && styles.loanButtonDisabled,
                ]}
                disabled={enviando}
                onPress={solicitarPrestamo}
              >
                <Text style={styles.loanButtonText}>
                  {enviando ? 'Enviando...' : 'Confirmar préstamo'}
                </Text>
              </Pressable>

              <Pressable
                style={styles.cancelButton}
                disabled={enviando}
                onPress={cerrarFormulario}
              >
                <Text style={styles.cancelButtonText}>
                  Cancelar
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  list: {
    padding: 16,
    paddingBottom: 30,
  },
  title: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#172554',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 22,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#172554',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#172554',
    marginBottom: 7,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 15,
    marginBottom: 15,
    color: '#172554',
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 9,
    marginBottom: 15,
    overflow: 'hidden',
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#172554',
    marginTop: 8,
    marginBottom: 15,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 17,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  codigo: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#475569',
  },
  estadoBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  estadoBueno: {
    backgroundColor: '#dcfce7',
  },
  estadoOtro: {
    backgroundColor: '#fee2e2',
  },
  estadoTexto: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#334155',
  },
  imageContainer: {
    height: 165,
    backgroundColor: '#f8fafc',
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 13,
  },
  image: {
    width: '90%',
    height: '90%',
  },
  imagePlaceholder: {
    color: '#64748b',
  },
  itemName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#172554',
    marginBottom: 6,
  },
  deporteTexto: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 10,
  },
  quantity: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#2563eb',
    textAlign: 'center',
  },
  quantityLabel: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 13,
  },
  loanButton: {
    backgroundColor: '#2563eb',
    padding: 13,
    borderRadius: 8,
    alignItems: 'center',
  },
  loanButtonDisabled: {
    backgroundColor: '#94a3b8',
  },
  loanButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  empty: {
    textAlign: 'center',
    color: '#64748b',
    padding: 20,
  },
  loader: {
    marginVertical: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    padding: 18,
  },
  modalScroll: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#172554',
    marginBottom: 18,
  },
  modalInfo: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 9,
  },
  confirmButton: {
    backgroundColor: '#2563eb',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelButton: {
    backgroundColor: '#e2e8f0',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  cancelButtonText: {
    color: '#172554',
    fontWeight: 'bold',
  },
});
