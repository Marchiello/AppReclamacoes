import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

const PICKER_OPTIONS = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [4, 3],
  quality: 0.8,
};

async function launchPickerWithPermission(
  requestPermission,
  launcher,
  permissionTitle,
  permissionMessage
) {
  const permission = await requestPermission();

  if (!permission.granted) {
    Alert.alert(permissionTitle, permissionMessage);
    return null;
  }

  const result = await launcher(PICKER_OPTIONS);

  if (result.canceled || !result.assets?.length) {
    return null;
  }

  return result.assets[0].uri;
}

export async function takePhotoFromCamera() {
  return launchPickerWithPermission(
    ImagePicker.requestCameraPermissionsAsync,
    ImagePicker.launchCameraAsync,
    'Permissão de câmera necessária',
    'Autorize o acesso à câmera nas configurações do aparelho para tirar uma foto.'
  );
}

export async function pickPhotoFromGallery() {
  return launchPickerWithPermission(
    () => ImagePicker.requestMediaLibraryPermissionsAsync(),
    ImagePicker.launchImageLibraryAsync,
    'Permissão de galeria necessária',
    'Autorize o acesso às fotos nas configurações do aparelho para selecionar uma imagem.'
  );
}
