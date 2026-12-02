import { Image } from 'expo-image';
import { CameraIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getPinTypeById, PIN_TYPES } from '../constants/pinTypes';
import { pickPhotoFromGallery, takePhotoFromCamera } from '../services/imagePickerService';
import { getCurrentLocation } from '../services/locationService';
import { createPin } from '../services/pinStorageService';

const MAX_PHOTOS = 3;

function CameraViewfinderIcon({ enabled }) {
  const strokeColor = enabled ? '#111111' : '#8E8E93';

  return (
    <View style={styles.viewfinderFrame}>
      <View style={[styles.corner, styles.cornerTopLeft, { borderColor: strokeColor }]} />
      <View style={[styles.corner, styles.cornerTopRight, { borderColor: strokeColor }]} />
      <View style={[styles.corner, styles.cornerBottomLeft, { borderColor: strokeColor }]} />
      <View style={[styles.corner, styles.cornerBottomRight, { borderColor: strokeColor }]} />

      <CameraIcon size={40} />
    </View>
  );
}

export default function AddPinModal({ visible, onClose, onPinCreated }) {
  const insets = useSafeAreaInsets();
  const [selectedTypeId, setSelectedTypeId] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [photoUris, setPhotoUris] = useState([]);
  const [isPickingMedia, setIsPickingMedia] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const isTypeSelected = selectedTypeId !== null;
  const selectedPinType = isTypeSelected ? getPinTypeById(selectedTypeId) : null;
  const hasReachedMaxPhotos = photoUris.length >= MAX_PHOTOS;
  const mediaButtonsEnabled =
    isTypeSelected && !hasReachedMaxPhotos && !isPickingMedia && !isSaving;

  function resetForm() {
    setSelectedTypeId(null);
    setIsDropdownOpen(false);
    setDescription('');
    setPhotoUris([]);
    setIsPickingMedia(false);
    setIsSaving(false);
  }

  function handleClose() {
    if (isSaving) {
      return;
    }
    resetForm();
    onClose();
  }

  function handleSelectCategory(typeId) {
    setSelectedTypeId(typeId);
    setIsDropdownOpen(false);
  }

  async function handleAddPhoto(pickerFn) {
    if (!mediaButtonsEnabled) {
      return;
    }

    setIsPickingMedia(true);
    try {
      const uri = await pickerFn();
      if (uri) {
        setPhotoUris((prev) => {
          if (prev.length >= MAX_PHOTOS) {
            return prev;
          }
          return [...prev, uri];
        });
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível carregar a imagem selecionada.');
    } finally {
      setIsPickingMedia(false);
    }
  }

  function handleRemovePhoto(indexToRemove) {
    setPhotoUris((prev) => prev.filter((_, index) => index !== indexToRemove));
  }

  async function handleCreate() {
    if (!isTypeSelected || isSaving) {
      return;
    }

    setIsSaving(true);
    try {
      const coords = await getCurrentLocation();
      const createdAt = new Date().toISOString();

      const savedPin = await createPin({
        typeId: selectedTypeId,
        description,
        photoUris,
        latitude: coords.latitude,
        longitude: coords.longitude,
        createdAt,
      });

      resetForm();
      onPinCreated(savedPin);
    } catch (error) {
      Alert.alert(
        'Erro ao criar reclamação',
        error?.message || 'Não foi possível obter sua localização atual para adicionar o pin.'
      );
      setIsSaving(false);
    }
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={styles.backdrop} onPress={handleClose} />

        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 20) }]}>
          <View style={styles.handle} />

          <Text style={styles.title}>Criar Reclamação</Text>

          <ScrollView
            showsVerticalScrollIndicator={true}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
          >
            <Text style={styles.sectionLabel}>Selecione uma categoria:</Text>

            <Pressable
              onPress={() => setIsDropdownOpen((prev) => !prev)}
              disabled={isSaving}
              style={styles.dropdownTrigger}
            >
              <View
                style={[
                  styles.chevron,
                  isDropdownOpen && styles.chevronOpen,
                ]}
              />

              {selectedPinType ? (
                <View style={styles.selectedCategoryRow}>
                  <View
                    style={[
                      styles.colorDot,
                      { backgroundColor: selectedPinType.color },
                    ]}
                  />
                  <Text style={styles.dropdownValueText}>
                    {selectedPinType.label}
                  </Text>
                </View>
              ) : (
                <Text style={styles.dropdownPlaceholder}>Categoria do problema</Text>
              )}
            </Pressable>

            {isDropdownOpen && (
              <View style={styles.dropdownMenu}>
                {PIN_TYPES.map((pinType, index) => {
                  const isSelected = selectedTypeId === pinType.id;
                  return (
                    <Pressable
                      key={pinType.id}
                      onPress={() => handleSelectCategory(pinType.id)}
                      style={[
                        styles.dropdownOption,
                        index > 0 && styles.dropdownOptionDivider,
                        isSelected && styles.dropdownOptionSelected,
                      ]}
                    >
                      <View
                        style={[
                          styles.colorDot,
                          { backgroundColor: pinType.color },
                        ]}
                      />
                      <Text
                        style={[
                          styles.dropdownOptionLabel,
                          isSelected && styles.dropdownOptionLabelSelected,
                        ]}
                      >
                        {pinType.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}

            <Text style={styles.sectionLabel}>Anexar Imagens:</Text>

            {!isTypeSelected && (
              <Text style={styles.hintText}>
                Selecione uma categoria acima para habilitar a câmera e a galeria.
              </Text>
            )}

            <View style={styles.mediaControls}>
              <Pressable
                onPress={() => handleAddPhoto(takePhotoFromCamera)}
                disabled={!mediaButtonsEnabled}
                style={({ pressed }) => [
                  styles.cameraButton,
                  !mediaButtonsEnabled && styles.disabledOpacity,
                  pressed && mediaButtonsEnabled && styles.pressedOpacity,
                ]}
              >
                <CameraViewfinderIcon enabled={mediaButtonsEnabled} />
              </Pressable>

              <Pressable
                onPress={() => handleAddPhoto(pickPhotoFromGallery)}
                disabled={!mediaButtonsEnabled}
                style={({ pressed }) => [
                  styles.galleryButton,
                  !mediaButtonsEnabled && styles.disabledOpacity,
                  pressed && mediaButtonsEnabled && styles.pressedOpacity,
                ]}
              >
                <Text style={styles.galleryButtonText}>
                  {hasReachedMaxPhotos ? 'Limite de 3 fotos' : 'Escolher na Galeria'}
                </Text>
              </Pressable>
            </View>

            {photoUris.length > 0 && (
              <View style={styles.slotsRow}>
                {photoUris.map((uri, index) => (
                  <View key={`${uri}-${index}`} style={styles.photoSlot}>
                    <Image
                      source={{ uri }}
                      style={styles.slotImage}
                      contentFit="cover"
                    />
                    <Pressable
                      onPress={() => handleRemovePhoto(index)}
                      disabled={isSaving}
                      style={styles.removePhotoButton}
                      hitSlop={6}
                    >
                      <Text style={styles.removePhotoText}>×</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            )}

            <Text style={styles.sectionLabel}>Descrição ( Opcional ):</Text>
            <TextInput
              style={styles.input}
              value={description}
              onChangeText={setDescription}
              placeholder="Descreva brevemente o problema:"
              placeholderTextColor="#7A7A7A"
              multiline
              maxLength={300}
              editable={!isSaving}
              textAlignVertical="top"
            />
          </ScrollView>

          <View style={styles.footerActions}>
            <Pressable
              onPress={handleClose}
              disabled={isSaving}
              style={({ pressed }) => [
                styles.actionButton,
                styles.cancelButton,
                pressed && !isSaving && styles.pressedOpacity,
              ]}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </Pressable>

            <Pressable
              onPress={handleCreate}
              disabled={!isTypeSelected || isSaving}
              style={({ pressed }) => [
                styles.actionButton,
                styles.createButton,
                (!isTypeSelected || isSaving) && styles.createButtonDisabled,
                pressed && isTypeSelected && !isSaving && styles.pressedOpacity,
              ]}
            >
              {isSaving ? (
                <View style={styles.savingRow}>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={styles.createButtonText}>Criando...</Text>
                </View>
              ) : (
                <Text style={styles.createButtonText}>Criar</Text>
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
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
    maxHeight: '90%',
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
  dropdownTrigger: {
    minHeight: 48,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#222222',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#E6E6E6',
  },
  chevron: {
    width: 10,
    height: 10,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: '#111111',
    transform: [{ rotate: '45deg' }, { translateY: -2 }],
  },
  chevronOpen: {
    transform: [{ rotate: '225deg' }, { translateY: -2 }],
  },
  selectedCategoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  dropdownPlaceholder: {
    fontSize: 16,
    color: '#7A7A7A',
  },
  dropdownValueText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111111',
  },
  dropdownMenu: {
    marginTop: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#222222',
    backgroundColor: '#EFEFEF',
    overflow: 'hidden',
  },
  dropdownOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 10,
  },
  dropdownOptionDivider: {
    borderTopWidth: 1,
    borderTopColor: '#D4D4D4',
  },
  dropdownOptionSelected: {
    backgroundColor: '#D8E6FF',
  },
  colorDot: {
    width: 16,
    height: 16,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.2)',
  },
  dropdownOptionLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: '#111111',
  },
  dropdownOptionLabelSelected: {
    fontWeight: '700',
  },
  hintText: {
    fontSize: 12,
    color: '#5F5F5F',
    marginBottom: 8,
  },
  mediaControls: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
    gap: 16,
  },
  cameraButton: {
    padding: 6,
  },
  viewfinderFrame: {
    width: 106,
    height: 92,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 24,
    height: 24,
  },
  cornerTopLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3.5,
    borderLeftWidth: 3.5,
  },
  cornerTopRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3.5,
    borderRightWidth: 3.5,
  },
  cornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3.5,
    borderLeftWidth: 3.5,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3.5,
    borderRightWidth: 3.5,
  },
  galleryButton: {
    backgroundColor: '#BDBDBD',
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 26,
    minWidth: 196,
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#111111',
  },
  disabledOpacity: {
    opacity: 0.45,
  },
  pressedOpacity: {
    opacity: 0.8,
  },
  slotsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  photoSlot: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: 6,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#D4D4D4',
  },
  slotImage: {
    width: '100%',
    height: '100%',
  },
  removePhotoButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removePhotoText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 17,
  },
  input: {
    minHeight: 74,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#222222',
    backgroundColor: '#E6E6E6',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#111111',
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
  cancelButton: {
    backgroundColor: '#BDBDBD',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111111',
  },
  createButton: {
    backgroundColor: '#0066FF',
  },
  createButtonDisabled: {
    backgroundColor: '#7FB2FF',
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  savingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
