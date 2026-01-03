import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function TestApp() {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>App Environment is Working!</Text>
            <Text style={styles.text}>If you see this, the Metro connection is fine.</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        color: '#fff',
        fontSize: 24,
        textAlign: 'center',
        marginBottom: 20,
    },
});
