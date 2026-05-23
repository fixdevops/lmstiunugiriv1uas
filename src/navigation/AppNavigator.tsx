import React from 'react';
import { View, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSupabase } from '../context/SupabaseContext';
import { colors } from '../theme/colors';

// Import Screens
import LoginScreen from '../screens/Auth/LoginScreen';
import StudentDashboard from '../screens/Dashboard/StudentDashboard';
import LecturerDashboard from '../screens/Dashboard/LecturerDashboard';
import AdminDashboard from '../screens/Dashboard/AdminDashboard';
import AbsensiScreen from '../screens/Dashboard/AbsensiScreen';
import ProfileScreen from '../screens/Dashboard/ProfileScreen';

// Admin Screens
import ManajemenUserScreen from '../screens/Admin/ManajemenUserScreen';
import TambahDosenScreen from '../screens/Admin/TambahDosen';
import TambahMahasiswaScreen from '../screens/Admin/TambahMahasiswa';
import TambahMatkulScreen from '../screens/Admin/TambahMatkul';
import TambahMenuScreen from '../screens/Admin/TambahMenuScreen';
import PenempatanKelasScreen from '../screens/Admin/PenempatanKelasScreen';
import PenugasanDosenScreen from '../screens/Admin/PenugasanDosenScreen';
import ManajemenMahasiswaScreen from '../screens/Admin/ManajemenMahasiswaScreen';
import ManajemenMatkulScreen from '../screens/Admin/ManajemenMatkulScreen';
import PengumumanScreen from '../screens/Admin/PengumumanScreen';

// Dosen Screens
import BukaAbsenScreen from '../screens/Dosen/BukaAbsenScreen';
import PenilaianScreen from '../screens/Dosen/PenilaianScreen';
import KelolaModulScreen from '../screens/Dosen/KelolaModulScreen';

// Mahasiswa Screens
import JadwalScreen from '../screens/Mahasiswa/JadwalScreen';
import TugasScreen from '../screens/Mahasiswa/TugasScreen';
import MahasiswaModulScreen from '../screens/Mahasiswa/ModulScreen';
import MahasiswaHistoriScreen from '../screens/Mahasiswa/HistoriScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const StudentTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={StudentDashboard} 
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={26} color={focused ? colors.primary : '#9CA3AF'} />
          ),
        }}
      />
      <Tab.Screen 
        name="Jadwal" 
        component={JadwalScreen} 
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'calendar' : 'calendar-outline'} size={26} color={focused ? colors.primary : '#9CA3AF'} />
          ),
        }}
      />
      <Tab.Screen 
        name="Tugas" 
        component={TugasScreen} 
        options={{
          tabBarButton: (props) => (
            <TouchableOpacity {...props} activeOpacity={0.9}>
              <View style={styles.floatingButtonContainer}>
                <View style={styles.floatingButton}>
                  <Ionicons name="document-text" size={28} color="#FFF" />
                </View>
              </View>
            </TouchableOpacity>
          ),
        }}
      />
      <Tab.Screen 
        name="ModulMahasiswa" 
        component={MahasiswaModulScreen} 
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'book' : 'book-outline'} size={26} color={focused ? colors.primary : '#9CA3AF'} />
          ),
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={26} color={focused ? colors.primary : '#9CA3AF'} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const LecturerTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tab.Screen 
        name="HomeDosen" 
        component={LecturerDashboard} 
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={26} color={focused ? colors.primaryDark : '#9CA3AF'} />
          ),
        }}
      />
      <Tab.Screen 
        name="ModulDosen" 
        component={KelolaModulScreen} 
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'book' : 'book-outline'} size={26} color={focused ? colors.primaryDark : '#9CA3AF'} />
          ),
        }}
      />
      <Tab.Screen 
        name="BukaAbsenDosen" 
        component={BukaAbsenScreen} 
        options={{
          tabBarButton: (props) => (
            <TouchableOpacity {...props} activeOpacity={0.9}>
              <View style={styles.floatingButtonContainer}>
                <View style={[styles.floatingButton, { backgroundColor: colors.primaryDark, shadowColor: colors.primaryDark }]}>
                  <MaterialCommunityIcons name="qrcode-scan" size={28} color="#FFF" />
                </View>
              </View>
            </TouchableOpacity>
          ),
        }}
      />
      <Tab.Screen 
        name="PenilaianDosen" 
        component={PenilaianScreen} 
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'checkmark-circle' : 'checkmark-circle-outline'} size={28} color={focused ? colors.primaryDark : '#9CA3AF'} />
          ),
        }}
      />
      <Tab.Screen 
        name="ProfileDosen" 
        component={ProfileScreen} 
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={26} color={focused ? colors.primaryDark : '#9CA3AF'} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const AdminTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tab.Screen 
        name="HomeAdmin" 
        component={AdminDashboard} 
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={26} color={focused ? '#064E3B' : '#9CA3AF'} />
          ),
        }}
      />
      <Tab.Screen 
        name="UsersAdmin" 
        component={ManajemenUserScreen} 
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'people' : 'people-outline'} size={26} color={focused ? '#064E3B' : '#9CA3AF'} />
          ),
        }}
      />
      <Tab.Screen 
        name="ActionAdmin" 
        component={TambahMenuScreen} 
        options={{
          tabBarButton: (props) => (
            <TouchableOpacity {...props} activeOpacity={0.9}>
              <View style={styles.floatingButtonContainer}>
                <View style={[styles.floatingButton, { backgroundColor: '#064E3B', shadowColor: '#064E3B' }]}>
                  <Ionicons name="add" size={32} color="#FFF" />
                </View>
              </View>
            </TouchableOpacity>
          ),
        }}
      />
      <Tab.Screen 
        name="MatkulAdmin" 
        component={ManajemenMatkulScreen} 
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'library' : 'library-outline'} size={26} color={focused ? '#064E3B' : '#9CA3AF'} />
          ),
        }}
      />
      <Tab.Screen 
        name="ProfileAdmin" 
        component={ProfileScreen} 
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'settings' : 'settings-outline'} size={26} color={focused ? '#064E3B' : '#9CA3AF'} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
  const { user } = useSupabase();

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <>
            {user.role === 'mahasiswa' && (
              <>
                <Stack.Screen name="StudentMain" component={StudentTabs} />
                <Stack.Screen name="AbsensiStudent" component={AbsensiScreen} />
                <Stack.Screen name="HistoriStudent" component={MahasiswaHistoriScreen} />
              </>
            )}
            {user.role === 'dosen' && (
              <Stack.Screen name="LecturerMain" component={LecturerTabs} />
            )}
            {user.role === 'admin' && (
              <>
                <Stack.Screen name="AdminMain" component={AdminTabs} />
                <Stack.Screen name="TambahDosenAdmin" component={TambahDosenScreen} />
                <Stack.Screen name="TambahMahasiswaAdmin" component={TambahMahasiswaScreen} />
                <Stack.Screen name="TambahMatkulAdmin" component={TambahMatkulScreen} />
                <Stack.Screen name="ManajemenMahasiswaAdmin" component={ManajemenMahasiswaScreen} />
                <Stack.Screen name="ManajemenMatkulAdmin" component={ManajemenMatkulScreen} />
                <Stack.Screen name="PenempatanKelasAdmin" component={PenempatanKelasScreen} />
                <Stack.Screen name="PenugasanDosenAdmin" component={PenugasanDosenScreen} />
                <Stack.Screen name="PengumumanAdmin" component={PengumumanScreen} />
              </>
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    elevation: 0,
    backgroundColor: '#ffffff',
    borderTopWidth: 0,
    height: Platform.OS === 'ios' ? 85 : 70,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  floatingButtonContainer: {
    top: -25,
    justifyContent: 'center',
    alignItems: 'center',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F0FDF4', // Mengikuti background untuk membuat efek cut-out palsu
  },
  floatingButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
    elevation: 5,
  }
});

export default AppNavigator;
