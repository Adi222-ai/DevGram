import React, { useState, useEffect } from "react";
import axios from "axios";
import { View, Text, TextInput, Button, ActivityIndicator, StyleSheet } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";

const EditPost = () => {
  const { postId } = useRoute().params; // Get the post ID from route params
  const [editingPostContent, setEditingPostContent] = useState("");
  const [loading, setLoading] = useState(true); // Loading state
  const navigation = useNavigation();

  useEffect(() => {
    const fetchPost = async () => {
      const token = await localStorage.getItem("access"); // Assuming you are storing the token somewhere
      if (!token) {
        navigation.navigate("Login"); // Navigate to login screen if no token
        return;
      }

      try {
        const response = await axios.get(
          `http://127.0.0.1:8000/api/posts/${postId}/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setEditingPostContent(response.data.content);
      } catch (error) {
        console.error("Failed to fetch post for editing:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [postId, navigation]);

  const handleEditPost = async () => {
    const token = await localStorage.getItem("access");
    if (!token) {
      console.error("You need to be logged in to edit a post.");
      return;
    }

    try {
      await axios.put(
        `http://127.0.0.1:8000/api/posts/${postId}/edit/`,
        { content: editingPostContent },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      navigation.navigate("Home"); // Redirect back to home after editing the post
    } catch (error) {
      console.error("Failed to update post:", error.response?.data?.detail || error);
    }
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : (
        <View style={styles.card}>
          <Text style={styles.title}>Edit Post</Text>
          <TextInput
            value={editingPostContent}
            onChangeText={setEditingPostContent}
            placeholder="Edit your post..."
            multiline
            numberOfLines={5}
            style={styles.textInput}
          />
          <Button title="Update Post" onPress={handleEditPost} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#FFDEE9",
  },
  card: {
    width: "100%",
    maxWidth: 600,
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  title: {
    fontSize: 24,
    marginBottom: 16,
    textAlign: "center",
  },
  textInput: {
    height: 150,
    borderColor: "#ccc",
    borderWidth: 1,
    marginBottom: 20,
    padding: 10,
    borderRadius: 8,
  },
});

export default EditPost;
