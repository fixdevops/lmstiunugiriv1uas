module.exports = {
  preset: 'react-native',
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': 'babel-jest',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(jest-)?react-native|@react-native|@react-navigation|@expo|expo-linking|expo-secure-store|expo-modules-core|@supabase|@testing-library)',
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'native'],
  setupFiles: ['./jest.setup.js'],
  moduleNameMapper: {
    '^expo-linking$': '<rootDir>/src/__mocks__/expo-linking.js',
    '^../lib/supabase$': '<rootDir>/src/__mocks__/supabase.js',
    '^../../lib/supabase$': '<rootDir>/src/__mocks__/supabase.js',
    '^../services/lmsApi$': '<rootDir>/src/__mocks__/lmsApi.js',
    '^../../services/lmsApi$': '<rootDir>/src/__mocks__/lmsApi.js',
    '^../theme/colors$': '<rootDir>/src/__mocks__/colors.js',
    '^../../theme/colors$': '<rootDir>/src/__mocks__/colors.js',
    '^@expo/vector-icons$': '<rootDir>/src/__mocks__/vector-icons.js',
  },
  testMatch: ['**/src/__tests__/**/*.test.ts', '**/src/__tests__/**/*.test.tsx'],
};
