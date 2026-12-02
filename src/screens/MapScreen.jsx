import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AddPinModal from '../components/AddPinModal';
import CategoryLegendFilter from '../components/CategoryLegendFilter';
import PinDetailsModal from '../components/PinDetailsModal';
import { getPinTypeById } from '../constants/pinTypes';
import { getCurrentLocation } from '../services/locationService';
import { deletePin, getAllPins } from '../services/pinStorageService';

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const mapRef = useRef(null);

  const [location, setLocation] = useState(null);
  const [pins, setPins] = useState([]);
  const [errorMsg, setErrorMsg] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [selectedPin, setSelectedPin] = useState(null);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState(null);

  const visiblePins = selectedCategoryFilter
    ? pins.filter((pin) => pin.typeId === selectedCategoryFilter)
    : pins;

  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const [coords, savedPins] = await Promise.all([
        getCurrentLocation(),
        getAllPins(),
      ]);
      setLocation(coords);
      setPins(savedPins);
    } catch (error) {
      setErrorMsg(error?.message || 'Não foi possível carregar o mapa.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  function handlePinCreated(newPin) {
    setPins((prev) => [newPin, ...prev]);
    setIsAddModalVisible(false);

    if (selectedCategoryFilter && selectedCategoryFilter !== newPin.typeId) {
      setSelectedCategoryFilter(null);
    }

    mapRef.current?.animateToRegion(
      {
        latitude: newPin.latitude,
        longitude: newPin.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      },
      450
    );
  }

  async function handleDeletePin(pinId) {
    await deletePin(pinId);
    setPins((prev) => prev.filter((item) => item.id !== pinId));
    setSelectedPin(null);
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Obtendo sua localização...</Text>
      </View>
    );
  }

  if (errorMsg || !location) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{errorMsg}</Text>
        <Pressable onPress={loadInitialData} style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Tentar novamente</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }}
        showsUserLocation={true}
      >
        {visiblePins.map((pin) => {
          const pinType = getPinTypeById(pin.typeId);
          return (
            <Marker
              key={pin.id}
              coordinate={{
                latitude: pin.latitude,
                longitude: pin.longitude,
              }}
              pinColor={pinType.color}
              onPress={() => setSelectedPin(pin)}
            />
          );
        })}
      </MapView>

      <View style={[styles.topOverlay, { top: Math.max(insets.top, 12) + 6 }]}>
        <CategoryLegendFilter
          selectedTypeId={selectedCategoryFilter}
          onSelectType={setSelectedCategoryFilter}
          pins={pins}
        />

        {pins.length > 0 && (
          <View style={styles.topBadge}>
            <Text style={styles.topBadgeText}>
              {visiblePins.length === 0
                ? 'Nenhum caso nesta categoria'
                : `${visiblePins.length} ${visiblePins.length === 1 ? 'caso exibido' : 'casos exibidos'} · Toque para detalhes`}
            </Text>
          </View>
        )}
      </View>

      <View style={[styles.footerContainer, { bottom: Math.max(insets.bottom, 20) + 12 }]}>
        <Pressable
          onPress={() => setIsAddModalVisible(true)}
          style={({ pressed }) => [
            styles.addButton,
            pressed && styles.addButtonPressed,
          ]}
        >
          <Text style={styles.addButtonText}>+ Criar Reclamação</Text>
        </Pressable>
      </View>

      <AddPinModal
        visible={isAddModalVisible}
        onClose={() => setIsAddModalVisible(false)}
        onPinCreated={handlePinCreated}
      />

      <PinDetailsModal
        pin={selectedPin}
        onClose={() => setSelectedPin(null)}
        onDeletePin={handleDeletePin}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 15,
    color: '#374151',
  },
  errorText: {
    color: '#DC2626',
    textAlign: 'center',
    fontSize: 15,
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  topOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    gap: 8,
  },
  topBadge: {
    alignSelf: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  topBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
  },
  footerContainer: {
    position: 'absolute',
    alignSelf: 'center',
  },
  addButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  addButtonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
