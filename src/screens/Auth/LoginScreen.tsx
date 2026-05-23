import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../../theme/colors';
import { useSupabase } from '../../context/SupabaseContext';

const LoginScreen = () => {
  const { login } = useSupabase();

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Text style={styles.logoText}>LMS</Text>
        <Text style={styles.subtitle}>Sistem Manajemen Pembelajaran</Text>
      </View>
      
      <View style={styles.formContainer}>
        <Text style={styles.label}>Pilih Peran Untuk Mock Login:</Text>
        
        <TouchableOpacity 
          style={[styles.btn, { backgroundColor: colors.primary }]}
          onPress={() => login('mahasiswa')}
        >
          <Text style={styles.btnText}>Login sebagai Mahasiswa (Semester 4)</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.btn, { backgroundColor: colors.primaryDark }]}
          onPress={() => login('dosen')}
        >
          <Text style={styles.btnText}>Login sebagai Dosen</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.btn, { backgroundColor: '#064E3B' }]} // Emerald 900
          onPress={() => login('admin')}
        >
          <Text style={styles.btnText}>Login sebagai Admin</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  logoText: {
    fontSize: 64,
    fontWeight: 'bold',
    color: colors.primary,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 10,
  },
  formContainer: {
    backgroundColor: colors.surface,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 20,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  btn: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
  },
  btnText: {
    color: colors.surface,
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default LoginScreen;
