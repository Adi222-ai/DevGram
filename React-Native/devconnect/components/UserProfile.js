import React, { useEffect, useState } from "react";
import { View, Text, Button, StyleSheet } from "react-native";
import axios from "axios";
import { useRoute, useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const UserProfile = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { userId } = route.params;
  
  const [userProfile, setUserProfile] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchUserProfile = async () => {
      const token = await AsyncStorage.getItem("access");

      if (!token) {
        navigation.navigate("Login");
        return;
      }

      try {
        const response = await axios.get(`http://127.0.0.1:8000/api/profile/${userId}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUserProfile(response.data);

        // Fetch follow status
        const followResponse = await axios.get(`http://127.0.0.1:8000/api/follow/${userId}/status/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setIsFollowing(followResponse.data.is_following);
      } catch (error) {
        setErrorMessage(error.response?.data.detail || "Failed to fetch profile");
      }
    };

    fetchUserProfile();
  }, [userId, navigation]);

  const handleFollowToggle = async () => {
    const token = await AsyncStorage.getItem("access");
    
    try {
      if (isFollowing) {
        await axios.delete(`http://127.0.0.1:8000/api/unfollow/${userId}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        // Update UI instantly
        setIsFollowing(false);
        setUserProfile((prevProfile) => ({
          ...prevProfile,
          followers_count: prevProfile.followers_count - 1,
        }));
      } else {
        await axios.post(`http://127.0.0.1:8000/api/follow/${userId}/`, {}, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        // Update UI instantly
        setIsFollowing(true);
        setUserProfile((prevProfile) => ({
          ...prevProfile,
          followers_count: prevProfile.followers_count + 1,
        }));
      }
    } catch (error) {
      setErrorMessage(error.response?.data.detail || "Action failed");
    }
  };

  return (
    <View style={styles.container}>
      {errorMessage ? (
        <Text style={styles.errorText}>{errorMessage}</Text>
      ) : (
        <>
          {userProfile ? (
            <>
              <Text style={styles.title}>{userProfile.user.username}'s Profile</Text>
              <Text style={styles.text}>Bio: {userProfile.bio}</Text>
              <Text style={styles.text}>Followers: {userProfile.followers_count}</Text>
              <Text style={styles.text}>Following: {userProfile.following_count}</Text>
              <Button
                title={isFollowing ? "Unfollow" : "Follow"}
                onPress={handleFollowToggle}
              />
            </>
          ) : (
            <Text style={styles.text}>Loading...</Text>
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f9f9f9",
  },
  title: {
    fontSize: 24,
    marginBottom: 10,
  },
  text: {
    fontSize: 16,
    marginVertical: 5,
  },
  errorText: {
    color: "red",
  },
});

export default UserProfile;
