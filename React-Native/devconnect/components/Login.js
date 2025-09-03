import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ImageBackground, Dimensions } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { MaterialIcons } from "@expo/vector-icons"; 

const { width, height } = Dimensions.get("window"); // Get screen dimensions

const Login = ({ onLogin, navigation }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const response = await axios.post("http://127.0.0.1:8000/api/token/", {
        username,
        password,
      });

      const { access, refresh, user } = response.data;

      await AsyncStorage.setItem("access", access);
      await AsyncStorage.setItem("refresh", refresh);
      await AsyncStorage.setItem("username", user.username);

      onLogin(access);
      navigation.navigate("Home");
    } catch (error) {
      Alert.alert("Login Failed", error.response?.data.detail || "Unable to log in.");
    }
  };

  return (
    <ImageBackground 
      source={require("../assets/background.jpg")} 
      style={styles.background} 
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Login</Text>

          <TextInput
            style={styles.input}
            placeholder="Username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            placeholderTextColor="#ddd"
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholderTextColor="#ddd"
          />

          <TouchableOpacity style={styles.button} onPress={handleLogin}>
            <MaterialIcons name="login" size={24} color="#fff" />
            <Text style={styles.buttonText}>Login</Text>
          </TouchableOpacity>

          <Text style={styles.footerText}>
            Don't have an account?{" "}
            <Text style={styles.link} onPress={() => navigation.navigate("Signup")}>
              Sign up
            </Text>
          </Text>
        </View>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    width: width, 
    height: height, 
    position: "absolute",
  },
  overlay: {
    flex: 1,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.5)", // Dark overlay for readability
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "90%",
    padding: 20,
    alignItems: "center",
  },
  title: {
    fontSize: 30,
    marginBottom: 30,
    fontWeight: "bold",
    color: "#fff",
  },
  input: {
    width: "100%",
    height: 50,
    borderColor: "#fff",
    borderWidth: 1,
    borderRadius: 25,
    paddingHorizontal: 15,
    marginBottom: 15,
    color: "#fff",
    backgroundColor: "rgba(255, 255, 255, 0.2)", // Transparent input fields
  },
  button: {
    flexDirection: "row",
    width: "100%",
    backgroundColor: "#1976D2",
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 10,
  },
  footerText: {
    marginTop: 20,
    fontSize: 14,
    color: "#fff",
  },
  link: {
    color: "#BBDEFB",
    fontWeight: "bold",
  },
});

export default Login;
