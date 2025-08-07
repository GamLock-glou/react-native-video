import React, { useRef, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from "react-native";
import { Camera, CameraView, useCameraPermissions } from "expo-camera";
import * as MediaLibrary from "expo-media-library";
import { manipulateAsync } from "expo-image-manipulator";
import Canvas from "react-native-canvas";

const ASCII_CHARS = [" ", ".", ":", "-", "=", "+", "*", "#", "%", "@"];

function brightnessToChar(r: number, g: number, b: number) {
  const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
  const idx = Math.floor((brightness / 255) * (ASCII_CHARS.length - 1));
  return ASCII_CHARS[idx];
}

export default function CameraScreenASCII() {
  const [permission, requestPermission] = useCameraPermissions();
  const [mediaPerm, requestMediaPerm] = MediaLibrary.usePermissions();
  const cameraRef = useRef<CameraView>(null);
  const [ascii, setAscii] = useState<string>("");

  if (!permission?.granted || !mediaPerm?.granted)
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Требуются разрешения на камеру и доступ к медиа</Text>
        <TouchableOpacity
          onPress={() => {
            requestPermission();
            requestMediaPerm();
          }}
        >
          <Text style={{ marginTop: 20, color: "blue" }}>Запросить разрешения</Text>
        </TouchableOpacity>
      </View>
    );

  const onCanvasReady = async (canvas: any, imageUri: string) => {
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const img = new Image(canvas);
    img.src = imageUri;

    img.addEventListener("load", () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0, img.width, img.height);

      const imageData = ctx.getImageData(0, 0, img.width, img.height);
      const { data, width, height } = imageData;
      let text = "";

      for (let y = 0; y < height; y++) {
        let line = "";
        for (let x = 0; x < width; x++) {
          const idx = (y * width + x) * 4;
          const r = data[idx],
            g = data[idx + 1],
            b = data[idx + 2];
          line += brightnessToChar(r, g, b);
        }
        text += line + "\n";
      }
      setAscii(text);
    });
  };

  const onSnap = async () => {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.5 });
      await MediaLibrary.createAssetAsync(photo.uri);

      // Уменьшаем изображение
      const resized = await manipulateAsync(photo.uri, [{ resize: { width: 100, height: 60 } }], {
        format: "png",
      });

      // Для Canvas нам надо показать изображение и обработать пиксели
      setAscii(""); // очистить, пока ждем рендер

      // Сохраняем uri для рендера канваса
      setTimeout(() => onCanvasReady(canvasRef.current, resized.uri), 100);

    } catch (err) {
      console.error(err);
      Alert.alert("Ошибка", "Не удалось сделать фото или обработать изображение");
    }
  };

  const canvasRef = useRef(null);

  return (
    <View style={{ flex: 1 }}>
      <CameraView style={{ flex: 1 }} ref={cameraRef} ratio="16:9" />
      <TouchableOpacity style={styles.snapBtn} onPress={onSnap}>
        <Text style={styles.snapText}>📸</Text>
      </TouchableOpacity>

      {ascii ? (
        <ScrollView style={styles.asciiContainer}>
          <Text style={styles.asciiText}>{ascii}</Text>
        </ScrollView>
      ) : (
        <Canvas ref={canvasRef} style={{ display: "none" }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  snapBtn: {
    position: "absolute",
    bottom: 30,
    alignSelf: "center",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 50,
    zIndex: 10,
  },
  snapText: { fontSize: 24 },
  asciiContainer: {
    flex: 1,
    backgroundColor: "#000",
    paddingHorizontal: 10,
  },
  asciiText: {
    color: "#0f0",
    fontFamily: "monospace",
  },
});
