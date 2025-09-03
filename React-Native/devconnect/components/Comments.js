import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, Alert, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import axios from 'axios';
import { useRoute, useNavigation } from '@react-navigation/native';

const CommentsPage = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { postId } = route.params;
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchComments = async () => {
      const token = localStorage.getItem('access');
      if (!token) {
        navigation.navigate('Login');
        return;
      }

      try {
        const response = await axios.get(`http://127.0.0.1:8000/api/posts/${postId}/comment/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setComments(response.data);
      } catch (error) {
        setErrorMessage(error.response?.data.detail || 'Failed to fetch comments.');
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, [postId, navigation]);

  const handleAddComment = async () => {
    const token = localStorage.getItem('access');
    if (!token) {
      setErrorMessage('You need to be logged in to add a comment.');
      return;
    }

    if (newComment.trim() === '') {
      setErrorMessage('Comment cannot be empty.');
      return;
    }

    try {
      const response = await axios.post(
        `http://127.0.0.1:8000/api/posts/${postId}/comment/`,
        { content: newComment },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setComments([...comments, response.data]);
      setNewComment('');
    } catch (error) {
      setErrorMessage(error.response?.data.detail || 'Failed to add comment.');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Comments</Text>
      {errorMessage && <Alert>{errorMessage}</Alert>}

      <View style={styles.inputContainer}>
        <TextInput
          value={newComment}
          onChangeText={setNewComment}
          placeholder="Add a comment..."
          style={styles.textInput}
          multiline
        />
        <Button title="Post Comment" onPress={handleAddComment} />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : (
        <View style={styles.commentsContainer}>
          {comments.length === 0 ? (
            <Text>No comments yet.</Text>
          ) : (
            comments.map((comment) => (
              <View key={comment.id} style={styles.commentCard}>
                <Text style={styles.commentAuthor}>{comment.author.username}</Text>
                <Text>{comment.content}</Text>
              </View>
            ))
          )}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f9f9f9',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 20,
  },
  textInput: {
    borderColor: '#ccc',
    borderWidth: 1,
    padding: 8,
    borderRadius: 5,
    marginBottom: 10,
    height: 100,
    textAlignVertical: 'top',
  },
  commentsContainer: {
    marginTop: 20,
  },
  commentCard: {
    padding: 16,
    marginBottom: 10,
    backgroundColor: '#fff',
    borderRadius: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  commentAuthor: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
});

export default CommentsPage;
