import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { StyleSheet } from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

export default function RootLayout() {
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaProvider
      style={[
        styles.container,
      ]}
    >
      <StatusBar />
      <Stack
        screenOptions={{
          contentStyle: {
            paddingTop: insets.top,
            paddingBottom: insets.bottom
          },
          headerShown: false,
        }}
      />

    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'red',
    position: "relative",
  },
});
