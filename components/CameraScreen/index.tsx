import { CameraView, CameraType, useCameraPermissions } from "expo-camera";
import { createAssetAsync, usePermissions } from "expo-media-library";
import { useEffect, useRef, useState } from "react";
import {
  Button,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";

export const CameraScreen = () => {
  const [facing, setFacing] = useState<CameraType>("back");
  const [permission, requestPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = usePermissions();
  const cameraRef = useRef<CameraView>(null);

  useEffect(() => {
    if (!mediaPermission) {
      requestMediaPermission();
    }
  }, []);

  if (!permission) return <View />;

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>
          We need your permission to show the camera
        </Text>
        <Button onPress={requestPermission} title="Grant Permission" />
      </View>
    );
  }

  if (!mediaPermission || !mediaPermission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>
          We need your permission to save photos to your gallery
        </Text>
        <Button onPress={requestMediaPermission} title="Grant Media Library Permission" />
      </View>
    );
  }

  function toggleCameraFacing() {
    setFacing((current) => (current === "back" ? "front" : "back"));
  }

  async function takePhoto() {
    if (!cameraRef.current) return;

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 1,
      });
      console.log("📸 Photo taken:", photo.uri);

      const asset = await createAssetAsync(photo.uri);

      Alert.alert("Фото сделано", `Сохранено в галерее! ${asset}`);
    } catch (error) {
      console.error("Ошибка при съемке:", error);
      Alert.alert("Ошибка", "Не удалось сохранить фото");
    }
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing={facing}
        ref={cameraRef}
      >
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.button} onPress={toggleCameraFacing}>
            <Text style={styles.text}>🔄</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={takePhoto}>
            <Text style={styles.text}>📸</Text>
          </TouchableOpacity>
        </View>
      </CameraView>
    </View>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
  },
  message: {
    textAlign: "center",
    paddingBottom: 10,
  },
  camera: {
    flex: 1,
  },
  buttonContainer: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "transparent",
    margin: 64,
    justifyContent: 'space-around',
    gap: 10,
  },
  button: {
    alignSelf: "flex-end",
    alignItems: "center",
    justifyContent: "center",
    width: 100,
    height: 70,
    backgroundColor: 'gray',
    borderRadius: 12,
  },
  text: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
  },
});
