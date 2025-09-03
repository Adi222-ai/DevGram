import React, { useState, useEffect } from 'react';
import { View, Text, Alert, ScrollView, TouchableOpacity, Image, StyleSheet, Animated } from 'react-native';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';

const Home = ({ onLogout }) => {
  const [posts, setPosts] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [user, setUser] = useState(null);
  const navigation = useNavigation();
  const fadeAnim = useState(new Animated.Value(0))[0]; // For fade-in animation

  // Fetch like status for a post
  const fetchLikeStatus = async (postId) => {
    const token = localStorage.getItem('access');
    if (!token) return false;

    try {
      const response = await axios.get(`http://127.0.0.1:8000/api/like-status/${postId}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data.is_liked;
    } catch (error) {
      console.error(`Error fetching like status for post ${postId}:`, error);
      return false;
    }
  };

  // Fetch posts and user details
  useEffect(() => {
    const fetchPosts = async () => {
      const token = localStorage.getItem('access');
      if (!token) {
        navigation.navigate('Login');
        return;
      }

      try {
        const response = await axios.get('http://127.0.0.1:8000/api/posts/', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        // Fetch like status for each post
        const updatedPosts = await Promise.all(
          response.data.map(async (post) => ({
            ...post,
            is_liked: await fetchLikeStatus(post.id),
          }))
        );

        setPosts(updatedPosts);
      } catch (error) {
        setErrorMessage(error.response?.data.detail || 'Failed to fetch posts');
      }

      try {
        const userResponse = await axios.get('http://127.0.0.1:8000/api/user/', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setUser(userResponse.data);
      } catch (error) {
        setErrorMessage(error.response?.data.detail || 'Failed to fetch user info');
      }
    };

    fetchPosts();
  }, [navigation]);

  // Fade-in animation
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  // Handle Like Post
  const handleLike = async (postId) => {
    const token = localStorage.getItem('access');
    if (!token) {
      setErrorMessage('You need to be logged in to like a post.');
      return;
    }

    try {
      const response = await axios.post(
        `http://127.0.0.1:8000/api/posts/${postId}/like/`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post.id === postId
            ? { ...post, likes_count: response.data.likes_count, is_liked: true }
            : post
        )
      );
    } catch (error) {
      setErrorMessage(error.response?.data.detail || 'Failed to like post');
    }
  };

  // Handle Unlike Post
  const handleUnlike = async (postId) => {
    const token = localStorage.getItem('access');
    if (!token) {
      setErrorMessage('You need to be logged in to unlike a post.');
      return;
    }

    try {
      const response = await axios.delete(
        `http://127.0.0.1:8000/api/posts/${postId}/like/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post.id === postId
            ? { ...post, likes_count: response.data.likes_count, is_liked: false }
            : post
        )
      );
    } catch (error) {
      setErrorMessage(error.response?.data.detail || 'Failed to unlike post');
    }
  };

  const handleCreatePostRedirect = () => {
    navigation.navigate('CreatePost');
  };

  const handleEditPostRedirect = (postId) => {
    navigation.navigate('EditPost', { postId });
  };

  const handleDeletePost = async (postId) => {
    const token = localStorage.getItem('access');
    if (!token) {
      setErrorMessage('You need to be logged in to delete a post.');
      return;
    }

    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/posts/${postId}/delete/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setPosts(posts.filter((post) => post.id !== postId));
    } catch (error) {
      setErrorMessage(error.response?.data.detail || 'Failed to delete post');
    }
  };

  const handleGoToComments = (postId) => {
    navigation.navigate('Comments', { postId });
  };

  return (
    <ScrollView style={styles.scrollView}>
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <Text style={styles.headerText}>Welcome!</Text>
      </Animated.View>

      <View style={styles.content}>
        {errorMessage && <Alert>{errorMessage}</Alert>}

        <Text style={styles.title}>Posts</Text>
        {posts.length === 0 ? (
          <Text>No posts available.</Text>
        ) : (
          posts.map((post) => (
            <Animated.View key={post.id} style={[styles.postCard, { opacity: fadeAnim }]}>
              <Text style={styles.author} onPress={() => navigation.navigate('UserProfile', { userId: post.author.id })}>
                {post.author.username}
              </Text>
              <Text>{post.content}</Text>
              {post.image && (
                <Image
                  source={{ uri: `http://127.0.0.1:8000${post.image}` }}
                  style={styles.postImage}
                />
              )}
              <Text style={styles.likesAndComments}>
                Likes: {post.likes_count} | Comments: {post.comments_count}
              </Text>

              <View style={styles.cardActions}>
                <TouchableOpacity onPress={() => (post.is_liked ? handleUnlike(post.id) : handleLike(post.id))}>
                  <MaterialIcons name={post.is_liked ? "thumb-up" : "thumb-up-off-alt"} size={24} color="blue" />
                </TouchableOpacity>

                <TouchableOpacity onPress={() => handleGoToComments(post.id)}>
                  <MaterialIcons name="comment" size={24} color="green" />
                </TouchableOpacity>
                {user && user.id === post.author.id && (
                  <>
                    <TouchableOpacity onPress={() => handleEditPostRedirect(post.id)}>
                      <MaterialIcons name="edit" size={24} color="orange" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDeletePost(post.id)}>
                      <MaterialIcons name="delete" size={24} color="red" />
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </Animated.View>
          ))
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollView: { flex: 1, backgroundColor: '#f0f8ff' },
  header: { padding: 20, backgroundColor: '#6200ea', alignItems: 'center' },
  headerText: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  content: { padding: 15 },
  title: { fontSize: 20, fontWeight: '600', marginBottom: 10 },
  postCard: { padding: 15, backgroundColor: '#fff', borderRadius: 10, marginBottom: 15 },
  author: { fontSize: 16, fontWeight: '600', color: '#6200ea' },
  postImage: { width: '100%', height: 200, borderRadius: 8, marginVertical: 10 },
  cardActions: { flexDirection: 'row', justifyContent: 'space-around' },
});

export default Home;
