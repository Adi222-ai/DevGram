import React, { useState, useEffect } from "react";
import { View, Text, FlatList, TouchableOpacity, Image, Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import { Ionicons } from "@expo/vector-icons"; // For icons

const MyPosts = () => {
  const [posts, setPosts] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  useEffect(() => {
    const fetchPosts = async () => {
      const token = localStorage.getItem("access");

      if (!token) {
        navigation.navigate("Login");
        return;
      }

      try {
        const userResponse = await axios.get("http://127.0.0.1:8000/api/user/", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setUser(userResponse.data);

        const response = await axios.get("http://127.0.0.1:8000/api/user/posts/", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setPosts(response.data);
      } catch (error) {
        console.error("Failed to fetch posts:", error.response?.data?.detail || error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [navigation]);

  const handleDeletePost = async (postId) => {
    const token = localStorage.getItem("access");
    if (!token) {
      console.error("You need to be logged in to delete a post.");
      return;
    }

    try {
      await axios.delete(`http://127.0.0.1:8000/api/posts/${postId}/delete/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPosts(posts.filter((post) => post.id !== postId));
    } catch (error) {
      console.error("Failed to delete post:", error.response?.data?.detail || error);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#141e30", padding: 20 }}>
      {/* Header with Profile Icon */}
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ fontSize: 24, fontWeight: "bold", color: "#fff" }}>My Posts</Text>
        <TouchableOpacity onPress={() => navigation.navigate("Profile")}>
          <Ionicons name="person-circle-outline" size={32} color="#FFD700" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <Text style={{ color: "#fff" }}>Loading...</Text>
      ) : posts.length === 0 ? (
        <Text style={{ color: "#BBBBBB" }}>No posts available.</Text>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                borderRadius: 10,
                marginBottom: 20,
                padding: 10,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 3.5,
                elevation: 5,
              }}
            >
              {item.image && (
                <Image
                  source={{ uri: `http://127.0.0.1:8000${item.image}` }}
                  style={{ width: "100%", height: 200, borderRadius: 8, marginBottom: 10 }}
                />
              )}
              <Text style={{ fontSize: 18, fontWeight: "bold", color: "#FFD700" }}>
                {item.author.username}
              </Text>
              <Text style={{ color: "#fff" }}>{item.content}</Text>
              <Text style={{ color: "#CCCCCC", marginTop: 5 }}>
                Likes: {item.likes_count} | Comments: {item.comments_count}
              </Text>

              {user && user.id === item.author.id && (
                <View style={{ flexDirection: "row", marginTop: 10 }}>
                  <TouchableOpacity
                    onPress={() => navigation.navigate("EditPost", { postId: item.id })}
                    style={{ marginRight: 10 }}
                  >
                    <Ionicons name="create-outline" size={24} color="#FFD700" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() =>
                      Alert.alert("Delete Post", "Are you sure you want to delete this post?", [
                        { text: "Cancel" },
                        { text: "Delete", onPress: () => handleDeletePost(item.id) },
                      ])
                    }
                    style={{ marginRight: 10 }}
                  >
                    <Ionicons name="trash-bin-outline" size={24} color="#FF6347" />
                  </TouchableOpacity>
                </View>
              )}

              <TouchableOpacity
                onPress={() => navigation.navigate("Comments", { postId: item.id })}
                style={{
                  marginTop: 10,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <Ionicons name="chatbubble-outline" size={24} color="#87CEFA" />
                <Text style={{ color: "#87CEFA", marginLeft: 5 }}>Comments</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
};

export default MyPosts;
