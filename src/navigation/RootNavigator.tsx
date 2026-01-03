// Root Navigator - Updated with modal screens
import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuthStore, initAuthListener } from '../state';
import { colors } from '../theme';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';
import AddItemScreen from '../screens/AddItemScreen';
import ItemDetailScreen from '../screens/ItemDetailScreen';
import InStoreAssistantScreen from '../screens/InStoreAssistantScreen';

const Stack = createNativeStackNavigator();

const LoadingScreen: React.FC = () => (
    <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary[500]} />
    </View>
);

export const RootNavigator: React.FC = () => {
    const { isAuthenticated, isLoading } = useAuthStore();

    useEffect(() => {
        // Initialize auth state listener
        const unsubscribe = initAuthListener();
        return () => unsubscribe();
    }, []);

    if (isLoading) {
        return <LoadingScreen />;
    }

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {isAuthenticated ? (
                    <>
                        <Stack.Screen name="Main" component={MainTabs} />
                        <Stack.Screen
                            name="AddItem"
                            component={AddItemScreen}
                            options={{ presentation: 'modal' }}
                        />
                        <Stack.Screen
                            name="ItemDetail"
                            component={ItemDetailScreen}
                        />
                        <Stack.Screen
                            name="InStoreAssistant"
                            component={InStoreAssistantScreen}
                            options={{ presentation: 'modal' }}
                        />
                    </>
                ) : (
                    <Stack.Screen name="Auth" component={AuthStack} />
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background.primary,
    },
});

export default RootNavigator;
