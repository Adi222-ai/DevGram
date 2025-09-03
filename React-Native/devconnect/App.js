import React, { useState } from "react";
import { TouchableOpacity, Text, Animated, StyleSheet } from 'react-native';
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createDrawerNavigator } from "@react-navigation/drawer"; // Import Drawer Navigator
import { MaterialIcons } from 'react-native-vector-icons'; // Import Material Icons
import Login from "./components/Login";
import Signup from "./components/Signup";
import Home from "./components/Home";
import CreatePost from "./components/CreatePost";
import EditPost from "./components/EditPost";
import MyPosts from "./components/MyPosts";
import Profile from "./components/Profile";
import UserProfile from "./components/UserProfile";
import CommentsPage from "./components/Comments";
import FollowersList from "./components/FollowersList";

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

const App = () => {
  const [token, setToken] = useState(null);
  const [fadeAnim] = useState(new Animated.Value(0)); // Initialize fade animation

  const handleLogin = (token) => {
    setToken(token);
    // Trigger fade-in animation when user logs in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  const handleLogout = () => {
    setToken(null);
    // Trigger fade-out animation when user logs out
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  return (
    <NavigationContainer>
      {token ? (
        // When logged in, show Drawer Navigator with Home and other options
        <Drawer.Navigator initialRouteName="Home">
          <Drawer.Screen
            name="Home"
            options={({ navigation }) => ({
              drawerLabel: 'Home',
              headerRight: () => (
                <TouchableOpacity onPress={() => { handleLogout(); navigation.navigate('Login'); }} style={styles.logoutButton}>
                  <MaterialIcons name="logout" size={24} color="#6200ea" />
                </TouchableOpacity>
              ),
            })}
          >
            {({ navigation }) => <Home onLogout={handleLogout} navigation={navigation} />}
          </Drawer.Screen>
          <Drawer.Screen
            name="CreatePost"
            component={CreatePost}
            options={{
              drawerLabel: 'Create Post',
              drawerIcon: () => <MaterialIcons name="add-box" size={24} color="#6200ea" />
            }}
          />
          <Drawer.Screen
            name="MyPosts"
            component={MyPosts}
            options={{
              drawerLabel: 'My Posts',
              drawerIcon: () => <MaterialIcons name="post-add" size={24} color="#6200ea" />
            }}
          />
          <Drawer.Screen
            name="Profile"
            component={Profile}
            options={{
              drawerLabel: 'Profile',
              drawerIcon: () => <MaterialIcons name="account-circle" size={24} color="#6200ea" />
            }}
          />
          <Drawer.Screen
            name="UserProfile"
            component={UserProfile}
            options={{ drawerLabel: '' }}
          />
          <Drawer.Screen
            name="Comments"
            component={CommentsPage}
            options={{ drawerLabel: '' }}
          />
          {token && (
            <Drawer.Screen
              name="EditPost"
              component={EditPost}
              options={{ drawerLabel: '' }}
            />
          )}
          <Drawer.Screen name="Followers" component={FollowersList} options={{ drawerLabel: '' }} />
        </Drawer.Navigator>
      ) : (
        // When logged out, show Stack Navigator with Login and Signup
        <Stack.Navigator>
          <Stack.Screen
            name="Login"
            options={{ headerShown: false }}
          >
            {({ navigation }) => <Login onLogin={handleLogin} navigation={navigation} />}
          </Stack.Screen>
          <Stack.Screen name="Signup" component={Signup} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  logoutButton: {
    marginRight: 10,
    padding: 10,
  },
  fadeView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default App;
