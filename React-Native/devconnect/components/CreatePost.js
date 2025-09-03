import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert, Image } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker'; // For picking images
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from "@react-native-async-storage/async-storage";

const CreatePost = () => {
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const navigation = useNavigation();

  // Handle the image selection
  const handleImageChange = () => {
    launchImageLibrary(
      { mediaType: 'photo', quality: 1 },
      (response) => {
        if (response.didCancel) {
          setErrorMessage('Image selection was cancelled.');
        } else if (response.errorCode) {
          setErrorMessage(response.errorMessage);
        } else {
          setSelectedImage(response.assets[0].uri); // Update with selected image URI
        }
      }
    );
  };

  // Handle creating the post
  const handleCreatePost = async () => {
    const token = await AsyncStorage.getItem('access'); // Correct token retrieval
    if (!token) {
      setErrorMessage('You need to be logged in to create a post.');
      return;
    }
  
    const formData = new FormData();
    formData.append('content', newPostContent);
  
    if (selectedImage) {
      const imageUri = selectedImage.uri;
      const imageName = selectedImage.fileName || imageUri.split('/').pop(); // Extract name from URI
      const imageType = selectedImage.type || 'image/jpeg'; // Ensure a valid type
  
      formData.append('image', {
        uri: imageUri,
        name: imageName,
        type: imageType,
      });
    }
  
    // Debugging: Log FormData
    console.log('Sending FormData:');
    for (const pair of formData.entries()) {
      console.log(pair[0], pair[1]);
    }
  
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/posts/create/', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
        transformRequest: (data, headers) => {
          return data; // Ensure FormData is properly processed
        },
      });
  
      console.log('Post created:', response.data);
      navigation.navigate('Home');
    } catch (error) {
      console.log('Error:', error.response?.data);
      setErrorMessage(error.response?.data?.detail || 'Failed to create post');
    }
  };
  

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#141e30' }}>
      <Text style={{ fontSize: 24, color: '#fff', marginBottom: 20 }}>Create New Post</Text>

      {errorMessage ? (
        <Text style={{ color: 'red', marginBottom: 20 }}>{errorMessage}</Text>
      ) : null}

      <TextInput
        value={newPostContent}
        onChangeText={setNewPostContent}
        placeholder="Write your post..."
        placeholderTextColor="#fff"
        style={{
          width: '80%',
          height: 150,
          backgroundColor: 'rgba(20, 30, 48, 0.9)',
          color: '#fff',
          borderRadius: 8,
          padding: 10,
          marginBottom: 20,
          textAlignVertical: 'top',
        }}
        multiline
      />

      <Button title="Select Image" onPress={handleImageChange} color="#e52e71" />

      {selectedImage && (
        <Image
          source={{ uri: selectedImage }}
          style={{
            width: 100,
            height: 100,
            borderRadius: 8,
            marginTop: 10,
            marginBottom: 20,
          }}
        />
      )}

      <Button title="Create Post" onPress={handleCreatePost} color="#ff8a00" />
    </View>
  );
};

export default CreatePost;
