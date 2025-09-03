import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigation } from "@react-navigation/native";
import {
  View,
  Text,
  Button,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ImageBackground,
  Animated,
  StyleSheet,
  Dimensions,
} from "react-native";
import { Avatar } from "react-native-paper";
import { Ionicons } from "@expo/vector-icons";

const { width, height } = Dimensions.get("window");

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState("");
  const [profilePicture, setProfilePicture] = useState(null);
  const [newProfilePicture, setNewProfilePicture] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const navigation = useNavigation();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("access");

      if (!token) {
        navigation.navigate("Login");
        return;
      }

      try {
        const response = await axios.get("http://127.0.0.1:8000/api/profile/", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setProfile(response.data);
        setBio(response.data.bio);
        setProfilePicture(response.data.profile_picture);

        const followersResponse = await axios.get(`http://127.0.0.1:8000/api/followers/${response.data.user.username}/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setFollowers(followersResponse.data.followers);
        setFollowersCount(followersResponse.data.followers_count);

        const followingResponse = await axios.get(`http://127.0.0.1:8000/api/following/${response.data.user.username}/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setFollowing(followingResponse.data.following);
        setFollowingCount(followingResponse.data.following_count);
      } catch (error) {
        setErrorMessage(error.response?.data.detail || "Failed to fetch profile");
      }
    };

    fetchProfile();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, [navigation, fadeAnim]);

  const handleEditBio = () => setIsEditing(true);
  const handleBioChange = (text) => setBio(text);

  const handleSubmitBio = async () => {
    const token = localStorage.getItem("access");

    if (!token) {
      setErrorMessage("You need to be logged in to update your bio.");
      return;
    }

    try {
      const response = await axios.patch(
        "http://127.0.0.1:8000/api/profile/edit/",
        { bio },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setProfile(response.data);
      setIsEditing(false);
    } catch (error) {
      setErrorMessage(error.response?.data.detail || "Failed to update bio");
    }
  };

  const handleUploadProfilePicture = async () => {
    const token = localStorage.getItem("access");

    if (!token) {
      setErrorMessage("You need to be logged in to update your profile picture.");
      return;
    }

    const formData = new FormData();
    formData.append("profile_picture", {
      uri: newProfilePicture,
      type: "image/jpeg",
      name: "profile.jpg",
    });

    try {
      const response = await axios.patch(
        "http://127.0.0.1:8000/api/profile/edit/",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      setProfile(response.data);
      setProfilePicture(response.data.profile_picture);
      setNewProfilePicture(null);
    } catch (error) {
      setErrorMessage(error.response?.data.detail || "Failed to update profile picture");
    }
  };

  if (!profile) {
    return <ActivityIndicator size="large" color="#0000ff" />;
  }

  return (
    <ImageBackground source={{ uri: 'https://tse1.mm.bing.net/th?id=OIP.GHx3u9UCZi0yvOIXUmwVlAHaNK&pid=Api&P=0&h=180' }} style={styles.backgroundImage}>
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        <Text style={styles.title}>{profile.user.username}'s Profile</Text>

        {errorMessage && <Text style={styles.error}>{errorMessage}</Text>}

        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <Avatar.Image size={120} source={{ uri: `http://127.0.0.1:8000${profilePicture}` }} />
            <TouchableOpacity style={styles.cameraIcon} onPress={handleUploadProfilePicture}>
              <Ionicons name="camera" size={30} color="blue" />
            </TouchableOpacity>
          </View>
          <Text style={styles.username}>{profile.user.username}</Text>

          <View style={styles.bioSection}>
            {isEditing ? (
              <View>
                <TextInput
                  value={bio}
                  onChangeText={handleBioChange}
                  multiline
                  numberOfLines={4}
                  style={styles.bioInput}
                />
                <Button title="Save Bio" onPress={handleSubmitBio} />
                <Button title="Cancel" onPress={() => setIsEditing(false)} color="gray" />
              </View>
            ) : (
              <Text style={styles.bioText}>{profile.bio || "No bio available"}</Text>
            )}
          </View>
        </View>

        <View style={styles.followContainer}>
          <TouchableOpacity style={styles.followCard}>
            <Text style={styles.followTitle}>Followers</Text>
            <Text>{followersCount} Followers</Text>
            {followers.length > 0 ? (
              followers.map((follower, index) => (
                <Text key={index} style={styles.followText}>{follower}</Text>
              ))
            ) : (
              <Text>No followers</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.followCard}>
            <Text style={styles.followTitle}>Following</Text>
            <Text>{followingCount} Following</Text>
            {following.length > 0 ? (
              following.map((follow, index) => (
                <Text key={index} style={styles.followText}>{follow}</Text>
              ))
            ) : (
              <Text>No following</Text>
            )}
          </TouchableOpacity>
        </View>

        {!isEditing && (
          <Button title="Edit Bio" onPress={handleEditBio} style={styles.editButton} />
        )}
      </Animated.View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    resizeMode: 'cover',
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: '#fff',
  },
  error: {
    color: "red",
    marginTop: 10,
  },
  profileCard: {
    padding: 20,
    width: "100%",
    maxWidth: 600,
    backgroundColor: "#fff",
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    marginTop: 20,
  },
  avatarContainer: {
    alignItems: "center",
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
  username: {
    fontSize: 20,
    fontWeight: "500",
    textAlign: "center",
    marginTop: 10,
  },
  bioSection: {
    marginTop: 20,
  },
  bioInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  bioText: {
    textAlign: "center",
  },
  followContainer: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    marginTop: 20,
  },
  followCard: {
    padding: 20,
    backgroundColor: "#f4f4f4",
    width: "48%",
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  followTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  followText: {
    textAlign: "center",
  },
  editButton: {
    marginTop: 20,
  },
});

export default Profile;