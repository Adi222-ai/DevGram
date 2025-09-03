import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, Alert } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const FollowersList = ({ navigation }) => {
    const [followers, setFollowers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFollowers = async () => {
            try {
                const token = await localStorage.getItem("access");
                const username = await localStorage.getItem("username");

                if (!token || !username) {
                    Alert.alert("Session Expired", "Please log in again.");
                    // navigation.navigate("Login");
                    return;
                }

                const response = await axios.get(`http://127.0.0.1:8000/api/followers/${username}/`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                setFollowers(response.data.followers);
            } catch (error) {
                console.error("Error fetching followers:", error);
                Alert.alert("Error", "Failed to load followers.");
            } finally {
                setLoading(false);
            }
        };

        fetchFollowers();
    }, []);

    if (loading) {
        return <ActivityIndicator size="large" color="#1976D2" />;
    }

    return (
        <View>
            <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>Followers:</Text>
            <FlatList
                data={followers}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => <Text style={{ fontSize: 16, marginBottom: 5 }}>{item}</Text>}
            />
        </View>
    );
};

export default FollowersList;
