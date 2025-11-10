import { Tabs } from 'expo-router';
import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
// Tunalazimika kutumia components za msingi za RN kwa ajili ya TAB Bar customisation
import { StyleSheet, View, Text } from 'react-native'; 

// Marekebisho ya njia za uagizaji (Import Paths) ili kuepuka kosa la Aliasing:
import { HapticTab } from '@/components/haptic-tab'; 
import { Colors } from '@/constants/theme'; 
import { useColorScheme } from '@/hooks/use-color-scheme'; 

// Hii inahakikisha Expo Router inajua wapi pa kuanzia kwenye Tabs
export const unstable_settings = {
  initialRouteName: 'index',
};

// RANGI ZA DARK THEME
const PRIMARY_COLOR = '#03DAC6'; // Teal
const CARD_BACKGROUND = '#1E1E1E';
const LOGIN_SCREEN_BACKGROUND = '#121212'; // Hii ni rangi ya Dark Background

// Custom Tab Bar Button kwa ajili ya Add Item (FAB Style)
const AddItemTabButton = (props: any) => {
  return (
    <View style={styles.fabContainer}>
      <HapticTab {...props} style={[styles.fabButton, { backgroundColor: PRIMARY_COLOR }]}>
        <MaterialCommunityIcons name="plus" size={30} color={LOGIN_SCREEN_BACKGROUND} />
      </HapticTab>
    </View>
  );
};

// Component ya Custom Tab Label ambayo inatumika sasa (inakwepa kutumia 'title')
const CustomTabLabel = ({ focused, color, children }: { focused: boolean; color: string; children: string }) => (
    <Text style={[styles.tabLabel, { color: color, fontWeight: focused ? '600' : '400' }]}>
        {children}
    </Text>
);

export default function TabLayout() {
  const colorScheme = useColorScheme();
  
  // Custom colors kwa Dark Theme
  const activeColor = PRIMARY_COLOR;
  const inactiveColor = Colors[colorScheme ?? 'light'].text;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: activeColor,
        tabBarInactiveTintColor: inactiveColor,
        headerShown: false,
        // Dark Theme kwa Tab Bar
        tabBarStyle: {
            backgroundColor: CARD_BACKGROUND,
            borderTopColor: '#3A3A3A',
            paddingBottom: 5,
            paddingTop: 5,
        },
        // Laini hii sasa iko salama kutokana na marekebisho hapa chini
        tabBarButton: HapticTab, 
      }}>
      
      {/* 1. HOME */}
      <Tabs.Screen
        name="index"
        options={{
          // Tumeondoa 'title' na tunatumia 'tabBarLabel'
          tabBarLabel: ({ focused, color }) => <CustomTabLabel focused={focused} color={color}>Home</CustomTabLabel>,
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="home-variant" size={26} color={color} />,
        }}
      />
      
      {/* 2. INVENTORY */}
      <Tabs.Screen
        name="inventory"
        options={{
          // Tumeondoa 'title' na tunatumia 'tabBarLabel'
          tabBarLabel: ({ focused, color }) => <CustomTabLabel focused={focused} color={color}>Stock</CustomTabLabel>,
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="archive-edit-outline" size={26} color={color} />,
        }}
      />
      
      {/* 3. ADD ITEM (Custom FAB Button) */}
      <Tabs.Screen
        name="add-item" // Jina la faili la skrini mpya (add-item.tsx)
        options={{
          // Tunahitaji title kuwa tupu hapa ili tusione maandishi chini ya FAB
            title: '', 
          tabBarButton: AddItemTabButton, // Tumia custom FAB button
        }}
      />

      {/* 4. SALES */}
      <Tabs.Screen
        name="sales"
        options={{
          // Tumeondoa 'title' na tunatumia 'tabBarLabel'
          tabBarLabel: ({ focused, color }) => <CustomTabLabel focused={focused} color={color}>Sales</CustomTabLabel>,
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="cart-outline" size={26} color={color} />,
        }}
      />
      
      {/* 5. PROFILE (Au SKRINI YA MWISHO) */}
      <Tabs.Screen
        name="profile"
        options={{
          // Tumeondoa 'title' na tunatumia 'tabBarLabel'
          tabBarLabel: ({ focused, color }) => <CustomTabLabel focused={focused} color={color}>Profile</CustomTabLabel>,
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="account-circle-outline" size={26} color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
    fabContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        top: -15, // Punguza juu kidogo ili ionekane kama FAB
        marginHorizontal: 15, // Kuipa nafasi katikati
    },
    fabButton: {
        width: 60,
        height: 60,
        borderRadius: 30,
        elevation: 8, // Android shadow
        shadowColor: PRIMARY_COLOR,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabLabel: {
        fontSize: 12,
        // Hii inahakikisha mtindo wa lebo ya tab unazingatiwa
    },
});