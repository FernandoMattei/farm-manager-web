import React from 'react';
import { Platform, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';

interface ImageResult {
  base64: string;
  latitude?: number;
  longitude?: number;
}

export const UniversalImagePicker = {
  async pickImage(): Promise<ImageResult | null> {
    if (Platform.OS === 'web') {
      return this.pickImageWeb();
    } else {
      return this.pickImageMobile();
    }
  },

  async pickImageWeb(): Promise<ImageResult | null> {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.capture = 'environment' as any; // Use rear camera on mobile browsers

      input.onchange = async (event: any) => {
        const file = event.target.files[0];
        if (!file) {
          resolve(null);
          return;
        }

        // Convert to base64
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64 = (reader.result as string).split(',')[1];

          // Try to get GPS from browser
          let latitude: number | undefined;
          let longitude: number | undefined;

          try {
            if (navigator.geolocation) {
              const position = await new Promise<GeolocationPosition>((res, rej) => {
                navigator.geolocation.getCurrentPosition(res, rej, {
                  enableHighAccuracy: true,
                  timeout: 10000,
                  maximumAge: 0,
                });
              });
              latitude = position.coords.latitude;
              longitude = position.coords.longitude;
            }
          } catch (error) {
            console.log('Não foi possível obter GPS:', error);
          }

          resolve({ base64, latitude, longitude });
        };
        reader.readAsDataURL(file);
      };

      input.click();
    });
  },

  async pickImageMobile(): Promise<ImageResult | null> {
    try {
      // Request permissions
      const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
      const locationPermission = await Location.requestForegroundPermissionsAsync();

      if (cameraPermission.status !== 'granted') {
        Alert.alert('Permissão Negada', 'É necessário permitir acesso à câmera para tirar fotos.');
        return null;
      }

      if (locationPermission.status !== 'granted') {
        Alert.alert('Permissão Negada', 'É necessário permitir acesso à localização para registrar o GPS da foto.');
        return null;
      }

      // Take picture
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.5,
        base64: true,
      });

      if (result.canceled || !result.assets || !result.assets[0].base64) {
        return null;
      }

      // Get GPS location
      let latitude: number | undefined;
      let longitude: number | undefined;

      try {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
        latitude = location.coords.latitude;
        longitude = location.coords.longitude;
      } catch (error) {
        console.log('Não foi possível obter GPS:', error);
      }

      return {
        base64: result.assets[0].base64,
        latitude,
        longitude,
      };
    } catch (error) {
      console.error('Erro ao tirar foto:', error);
      Alert.alert('Erro', 'Não foi possível tirar a foto');
      return null;
    }
  },
};
