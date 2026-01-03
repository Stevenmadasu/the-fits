// Main Tab Navigator — Luxury Icons
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from './types';
import { colors, spacing } from '../theme';
import SocialHomeScreen from '../screens/SocialHomeScreen';
import ClosetScreen from '../screens/ClosetScreen';
import GenerateOutfitScreen from '../screens/GenerateOutfitScreen';
import LooksScreen from '../screens/LooksScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { Icon } from '../components/ui';
import { Compass, DoorClosed, Sparkles, Camera, User } from 'lucide-react-native';

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabs: React.FC = () => {
    return (
        <Tab.Navigator
            initialRouteName="Closet"
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarActiveTintColor: colors.primary[500], // Forest Green
                tabBarInactiveTintColor: colors.neutral[400], // Warm Grey
                tabBarStyle: styles.tabBar,
                tabBarLabelStyle: styles.tabLabel,
                tabBarIcon: ({ focused, color }) => {
                    let IconComponent;

                    switch (route.name) {
                        case 'Feed':
                            IconComponent = Compass;
                            break;
                        case 'Closet':
                            IconComponent = DoorClosed;
                            break;
                        case 'Generate':
                            IconComponent = Sparkles;
                            break;
                        case 'Looks':
                            IconComponent = Camera;
                            break;
                        case 'Profile':
                            IconComponent = User;
                            break;
                        default:
                            IconComponent = User;
                    }

                    return (
                        <View style={styles.iconContainer}>
                            <Icon
                                icon={IconComponent}
                                color={color}
                                size={24}
                                strokeWidth={focused ? 2 : 1.5}
                            />
                        </View>
                    );
                },
            })}
        >
            <Tab.Screen
                name="Feed"
                component={SocialHomeScreen}
                options={{ tabBarLabel: 'The Club' }}
            />
            <Tab.Screen
                name="Closet"
                component={ClosetScreen}
                options={{ tabBarLabel: 'Wardrobe' }}
            />
            <Tab.Screen
                name="Generate"
                component={GenerateOutfitScreen}
                options={{ tabBarLabel: 'Stylist' }}
            />
            <Tab.Screen
                name="Looks"
                component={LooksScreen}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
            />
        </Tab.Navigator>
    );
};

const styles = StyleSheet.create({
    tabBar: {
        backgroundColor: colors.background.primary,
        borderTopColor: colors.neutral[200],
        borderTopWidth: 1,
        paddingTop: spacing.xs,
        paddingBottom: spacing.sm,
        height: 80,
    },
    tabLabel: {
        fontSize: 10,
        fontWeight: '500',
        letterSpacing: 0.5,
    },
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 4,
    },
});

export default MainTabs;
