import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getPinTypeById } from '../constants/pinTypes';
import { formatRegistrationDate, formatTimeElapsed } from '../utils/dateUtils';

export default function PinDetailsModal({ pin, onClose, onDeletePin }) {
  const insets = useSafeAreaInsets();
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setSelectedPhotoIndex(0);
  }, [pin?.id]);

  if (!pin) {
    return null;
  }

  const pinType = getPinTypeById(pin.typeId);
  const formattedDate = formatRegistrationDate(pin.createdAt);
  const elapsedLabel = formatTimeElapsed(pin.createdAt);
  const photos = pin.photoUris ?? [];
  const activePhotoUri = photos[selectedPhotoIndex] ?? photos[0] ?? null;

  function confirmDelete() {
    if (isDeleting) {
      return;
    }

    Alert.alert(
      'Remover reclamação',
      'Deseja remover este pin do mapa?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            setIsDeleting(true);
            try {
              await onDeletePin(pin.id);
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ]
    );
  }

  return (
    <Modal
      visible={Boolean(pin)}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 20) }]}>
          <View style={styles.handle} />

          <Text style={styles.title}>Detalhes da Reclamação</Text>

          <ScrollView
            showsVerticalScrollIndicator={true}
            contentContainerStyle={styles.scrollContent}
          >
            <Text style={styles.sectionLabel}>Categoria:</Text>
            <View style={styles.outlinedBoxRow}>
              <View style={[styles.colorDot, { backgroundColor: pinType.color }]} />
              <Text style={styles.categoryValue}>{pinType.label}</Text>
            </View>

            <Text style={styles.sectionLabel}>Data do registro:</Text>
            <View style={styles.dateBox}>
              <Text style={styles.datePrimary}>{formattedDate}</Text>
              {Boolean(elapsedLabel) && (
                <Text style={styles.dateElapsed}>{elapsedLabel}</Text>
              )}
            </View>

            <Text style={styles.sectionLabel}>Imagens:</Text>
            {activePhotoUri ? (
              <View style={styles.galleryContainer}>
                <Image
                  source={{ uri: activePhotoUri }}
                  style={styles.featuredImage}
                  contentFit="cover"
                />

                {photos.length > 1 && (
                  <View style={styles.thumbnailsRow}>
                    {photos.map((uri, index) => {
                      const isActive = index === selectedPhotoIndex;
                      return (
                        <Pressable
                          key={`${uri}-${index}`}
                          onPress={() => setSelectedPhotoIndex(index)}
                          style={[
                            styles.thumbnailSlot,
                            isActive && styles.thumbnailSlotActive,
                          ]}
                        >
                          <Image
                            source={{ uri }}
                            style={styles.thumbnailImage}
                            contentFit="cover"
                          />
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </View>
            ) : (
              <View style={styles.noPhotoBox}>
                <Text style={styles.noPhotoText}>
                  Nenhuma imagem anexada a este registro.
                </Text>
              </View>
            )}

            <Text style={styles.sectionLabel}>Descrição:</Text>
            <View style={styles.descriptionBox}>
              <Text style={styles.descriptionText}>
                {pin.description ? pin.description : 'Nenhuma descrição informada.'}
              </Text>
            </View>

            <Text style={styles.coordsText}>
              Localização: {pin.latitude.toFixed(5)}, {pin.longitude.toFixed(5)}
            </Text>
          </ScrollView>

          <View style={styles.footerActions}>
            <Pressable
              onPress={confirmDelete}
              disabled={isDeleting}
              style={({ pressed }) => [
                styles.actionButton,
                styles.deleteButton,
                pressed && !isDeleting && styles.pressedOpacity,
              ]}
            >
              <Text style={styles.deleteButtonText}>
                {isDeleting ? 'Removendo...' : 'Remover'}
              </Text>
            </Pressable>

            <Pressable
              onPress={onClose}
              disabled={isDeleting}
              style={({ pressed }) => [
                styles.actionButton,
                styles.closeButton,
                pressed && styles.pressedOpacity,
              ]}
            >
              <Text style={styles.closeButtonText}>Fechar</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.58)',
  },
  sheet: {
    backgroundColor: '#E2E2E2',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    maxHeight: '88%',
    paddingHorizontal: 24,
    paddingTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 12,
  },
  handle: {
    alignSelf: 'center',
    width: 96,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#8A8A8A',
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111111',
    textAlign: 'center',
    marginBottom: 14,
  },
  scrollContent: {
    paddingBottom: 14,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111111',
    marginTop: 10,
    marginBottom: 8,
  },
  outlinedBoxRow: {
    minHeight: 46,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#222222',
    backgroundColor: '#E6E6E6',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  colorDot: {
    width: 16,
    height: 16,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.2)',
  },
  categoryValue: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#111111',
  },
  dateBox: {
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#222222',
    backgroundColor: '#E6E6E6',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  datePrimary: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111111',
  },
  dateElapsed: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0066FF',
    marginTop: 2,
  },
  galleryContainer: {
    gap: 10,
    alignItems: 'center',
  },
  featuredImage: {
    width: '100%',
    height: 210,
    borderRadius: 8,
    backgroundColor: '#0A0A0A',
    alignSelf: 'center',
  },
  thumbnailsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    gap: 12,
  },
  thumbnailSlot: {
    width: 76,
    height: 76,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: '#0A0A0A',
  },
  thumbnailSlotActive: {
    borderColor: '#0066FF',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  noPhotoBox: {
    height: 92,
    borderRadius: 6,
    backgroundColor: '#0A0A0A',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  noPhotoText: {
    fontSize: 13,
    color: '#E5E5E5',
    textAlign: 'center',
  },
  descriptionBox: {
    minHeight: 72,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#222222',
    backgroundColor: '#E6E6E6',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 21,
    color: '#111111',
  },
  coordsText: {
    marginTop: 10,
    fontSize: 12,
    color: '#555555',
  },
  footerActions: {
    flexDirection: 'row',
    gap: 16,
    paddingTop: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButton: {
    backgroundColor: '#BDBDBD',
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#991B1B',
  },
  closeButton: {
    backgroundColor: '#0066FF',
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  pressedOpacity: {
    opacity: 0.8,
  },
});
