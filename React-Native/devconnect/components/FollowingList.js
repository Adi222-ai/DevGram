import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator } from 'react-native';

const FollowingList = ({ username }) => {
    const [following, setFollowing] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`http://127.0.0.1:8000/api/following/${username}/`)
            .then(response => response.json())
            .then(data => {
                setFollowing(data.following);
                setLoading(false);
            })
            .catch(error => console.error("Error fetching following:", error));
    }, [username]);

    if (loading) {
        return <ActivityIndicator size="large" color="#0000ff" />;
    }

    return (
        <View>
            <Text>Following:</Text>
            <FlatList
                data={following}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => <Text>{item}</Text>}
            />
        </View>
    );
};

export default FollowingList;
