import React from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSupabase } from '../context/SupabaseContext';
import { colors } from '../theme/colors';

// Import Screens
import LoginScreen from '../screens/Auth/LoginScreen';
import ForgotPasswordScreen from '../screens/Auth/ForgotPasswordScreen';
import OtpVerifyScreen from '../screens/Auth/OtpVerifyScreen';
import NewPasswordScreen from '../screens/Auth/NewPasswordScreen';
import StudentDashboard from '../screens/Dashboard/StudentDashboard';
import LecturerDashboard from '../screens/Dashboard/LecturerDashboard';
import AdminDashboard from '../screens/Dashboard/AdminDashboard';
import AbsensiScreen from '../screens/Dashboard/AbsensiScreen';
import ProfileScreen from '../screens/Dashboard/ProfileScreen';

// Admin Screens
import ManajemenUserScreen from '../screens/Admin/ManajemenUserScreen';
import ManajemenDosenScreen from '../screens/Admin/ManajemenDosenScreen';
import TambahDosenScreen from '../screens/Admin/TambahDosen';
import TambahMahasiswaScreen from '../screens/Admin/TambahMahasiswa';
import TambahMatkulScreen from '../screens/Admin/TambahMatkul';
import TambahMenuScreen from '../screens/Admin/TambahMenuScreen';

import ManajemenMahasiswaScreen from '../screens/Admin/ManajemenMahasiswaScreen';
import ManajemenMatkulScreen from '../screens/Admin/ManajemenMatkulScreen';
import PengumumanScreen from '../screens/Admin/PengumumanScreen';
import ManajemenKelasScreen from '../screens/Admin/ManajemenKelasScreen';
import ManajemenJadwalScreen from '../screens/Admin/ManajemenJadwalScreen';
import ManajemenBannerScreen from '../screens/Admin/ManajemenBannerScreen';

// Dosen Screens
import BukaAbsenScreen from '../screens/Dosen/BukaAbsenScreen';
import RekapAbsensiScreen from '../screens/Dosen/RekapAbsensiScreen';
import PenilaianScreen from '../screens/Dosen/PenilaianScreen';
import KelolaModulScreen from '../screens/Dosen/KelolaModulScreen';
import KelolaTugasScreen from '../screens/Dosen/KelolaTugasScreen';

// Mahasiswa Screens
import JadwalScreen from '../screens/Mahasiswa/JadwalScreen';
import TugasScreen from '../screens/Mahasiswa/TugasScreen';
import MahasiswaModulScreen from '../screens/Mahasiswa/ModulScreen';
import MahasiswaHistoriScreen from '../screens/Mahasiswa/HistoriScreen';
import NotifikasiScreen from '../screens/Mahasiswa/NotifikasiScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const StudentTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#9CA3AF',
      }}
    >
      <Tab.Screen
        name="Home"
        component={StudentDashboard}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={24} color={focused ? colors.primary : '#9CA3AF'} />
          ),
        }}
      />
      <Tab.Screen
        name="ModulMahasiswa"
        component={MahasiswaModulScreen}
        options={{
          tabBarLabel: 'Modul',
          tabBarIcon: ({ focused }) => (
            <Ionicons name={focused ? 'book' : 'book-outline'} size={24} color={focused ? colors.primary : '#9CA3AF'} />
          ),
        }}
      />
      <Tab.Screen
        name="AbsensiMahasiswa"
        component={AbsensiScreen}
        options={{
          tabBarLabel: 'Absensi',
          tabBarButton: (props) => (
            <TouchableOpacity {...props} activeOpacity={0.9}>
              <View style={styles.floatingButtonContainer}>
                <View style={styles.floatingButton}>
                  <MaterialCommunityIcons name="qrcode-scan" size={26} color="#FFF" />
                </View>
                <Text style={styles.floatingLabel}>Absensi</Text>
              </View>
            </TouchableOpacity>
          ),
        }}
      />
      <Tab.Screen
        name="HistoriMahasiswa"
        component={MahasiswaHistoriScreen}
        options={{
          tabBarLabel: 'Histori',
          tabBarIcon: ({ focused }) => (
            <Ionicons name={focused ? 'time' : 'time-outline'} size={24} color={focused ? colors.primary : '#9CA3AF'} />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileMahasiswa"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={24} color={focused ? colors.primary : '#9CA3AF'} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const dosenTabIcon = (focused: boolean, active: keyof typeof Ionicons.glyphMap, inactive: keyof typeof Ionicons.glyphMap) => (
  <Ionicons
    name={focused ? active : inactive}
    size={24}
    color={focused ? colors.primary : '#9CA3AF'}
  />
);

const LecturerTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: [styles.tabBar, Platform.OS === 'web' && styles.tabBarWeb],
        tabBarLabelStyle: styles.tabLabel,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#9CA3AF',
      }}
    >
      <Tab.Screen
        name="HomeDosen"
        component={LecturerDashboard}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ focused }) => dosenTabIcon(focused, 'home', 'home-outline'),
        }}
      />
      <Tab.Screen
        name="ModulDosen"
        component={KelolaModulScreen}
        options={{
          tabBarLabel: 'Modul',
          tabBarIcon: ({ focused }) => dosenTabIcon(focused, 'book', 'book-outline'),
        }}
      />
      <Tab.Screen
        name="BukaAbsenDosen"
        component={BukaAbsenScreen}
        options={{
          tabBarLabel: 'Absensi',
          tabBarIcon: ({ focused }) => (
            <MaterialCommunityIcons
              name={focused ? 'qrcode-scan' : 'qrcode-scan'}
              size={24}
              color={focused ? colors.primary : '#9CA3AF'}
            />
          ),
        }}
      />
      <Tab.Screen
        name="TugasDosen"
        component={KelolaTugasScreen}
        options={{
          tabBarLabel: 'Tugas',
          tabBarIcon: ({ focused }) => dosenTabIcon(focused, 'document-text', 'document-text-outline'),
        }}
      />
      <Tab.Screen
        name="ProfileDosen"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused }) => dosenTabIcon(focused, 'person', 'person-outline'),
        }}
      />
    </Tab.Navigator>
  );
};

const adminTabIcon = (focused: boolean, active: keyof typeof Ionicons.glyphMap, inactive: keyof typeof Ionicons.glyphMap) => (
  <Ionicons
    name={focused ? active : inactive}
    size={24}
    color={focused ? colors.primary : '#9CA3AF'}
  />
);

const AdminTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#9CA3AF',
      }}
    >
      <Tab.Screen
        name="HomeAdmin"
        component={AdminDashboard}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ focused }) => adminTabIcon(focused, 'home', 'home-outline'),
        }}
      />
      <Tab.Screen
        name="UsersAdmin"
        component={ManajemenUserScreen}
        options={{
          tabBarLabel: 'Users',
          tabBarIcon: ({ focused }) => adminTabIcon(focused, 'people', 'people-outline'),
        }}
      />
      <Tab.Screen
        name="DataAdmin"
        component={TambahMenuScreen}
        options={{
          tabBarLabel: 'Data',
          tabBarIcon: ({ focused }) => adminTabIcon(focused, 'folder', 'folder-outline'),
        }}
      />
      <Tab.Screen
        name="MatkulAdmin"
        component={ManajemenMatkulScreen}
        options={{
          tabBarLabel: 'Sks',
          tabBarIcon: ({ focused }) => adminTabIcon(focused, 'school', 'school-outline'),
        }}
      />
      <Tab.Screen
        name="ProfileAdmin"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused }) => adminTabIcon(focused, 'person', 'person-outline'),
        }}
      />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
  const { user, loading } = useSupabase();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FAFAFA' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="OtpVerify" component={OtpVerifyScreen} />
            <Stack.Screen name="NewPassword" component={NewPasswordScreen} />
          </>
        ) : (
          <>
            {user.role === 'mahasiswa' && (
              <>
                <Stack.Screen name="StudentMain" component={StudentTabs} />
                <Stack.Screen name="TugasMahasiswa" component={TugasScreen} />
                <Stack.Screen name="JadwalMahasiswa" component={JadwalScreen} />
                <Stack.Screen name="NotifikasiMahasiswa" component={NotifikasiScreen} />
              </>
            )}
            {user.role === 'dosen' && (
              <>
                <Stack.Screen name="LecturerMain" component={LecturerTabs} />
                <Stack.Screen name="PenilaianDosenStack" component={PenilaianScreen} />
                <Stack.Screen name="RekapAbsensiDosen" component={RekapAbsensiScreen} />
              </>
            )}
            {user.role === 'admin' && (
              <>
                <Stack.Screen name="AdminMain" component={AdminTabs} />
                <Stack.Screen name="TambahDosenAdmin" component={TambahDosenScreen} />
                <Stack.Screen name="TambahMahasiswaAdmin" component={TambahMahasiswaScreen} />
                <Stack.Screen name="TambahMatkulAdmin" component={TambahMatkulScreen} />
                <Stack.Screen name="ManajemenMahasiswaAdmin" component={ManajemenMahasiswaScreen} />
                <Stack.Screen name="ManajemenMatkulAdmin" component={ManajemenMatkulScreen} />
                <Stack.Screen name="ManajemenDosenAdmin" component={ManajemenDosenScreen} />

                <Stack.Screen name="PengumumanAdmin" component={PengumumanScreen} />
                <Stack.Screen name="ManajemenKelasAdmin" component={ManajemenKelasScreen} />
                <Stack.Screen name="ManajemenJadwalAdmin" component={ManajemenJadwalScreen} />
                <Stack.Screen name="ManajemenBannerAdmin" component={ManajemenBannerScreen} />
              </>
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabBarWeb: {
    position: 'relative' as const,
    zIndex: 10,
  },
  tabBar: {
    elevation: 0,
    backgroundColor: '#ffffff',
    borderTopWidth: 0,
    height: Platform.OS === 'ios' ? 90 : Platform.OS === 'web' ? 80 : 75,
    paddingBottom: Platform.OS === 'ios' ? 24 : Platform.OS === 'web' ? 12 : 10,
    paddingTop: 10,
    ...(Platform.OS === 'web'
      ? ({ boxShadow: '0 -4px 20px rgba(0,0,0,0.06)' } as object)
      : {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.08,
          shadowRadius: 15,
        }),
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 4,
  },
  floatingButtonContainer: {
    top: -24,
    justifyContent: 'center',
    alignItems: 'center',
    width: 72,
  },
  floatingButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
    ...(Platform.OS === 'web'
      ? ({ boxShadow: `0 8px 20px ${colors.primary}66` } as object)
      : {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.5,
          shadowRadius: 8,
          elevation: 8,
        }),
  },
  floatingLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'center',
  },
});

export default AppNavigator;
