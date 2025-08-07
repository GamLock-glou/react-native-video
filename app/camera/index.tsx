import { CameraScreen, CameraScreenASCII } from "@/components";
import { Link, Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

const CameraPage = () => {
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Camera" }} />
      <CameraScreenASCII />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
});

export default CameraPage;
