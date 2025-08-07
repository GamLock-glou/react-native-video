import { Link, Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

const MainPage = () => {
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Main", headerShown: true }} />
      <Link href={"/camera"}>
        <Text>Camera</Text>
      </Link>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
});

export default MainPage;
