/**
 * Preservation Modal Tests (BEFORE FIX)
 *
 * GOAL: Rekam baseline perilaku RecoveryModal pada kode UNFIXED.
 *   Tes ini harus LULUS pada kode yang belum diperbaiki.
 *
 * Tests:
 *   - handleUpdate dengan newPassword.length < 6 → Alert muncul, completeRecovery tidak dipanggil
 *   - Tombol "Batal" → cancelRecovery() dipanggil
 *
 * Requirements: 3.4, 3.5
 */

import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { Alert } from 'react-native';

// ─── MOCKS ────────────────────────────────────────────────────────────────────

const mockCompleteRecovery = jest.fn().mockResolvedValue(undefined);
const mockCancelRecovery = jest.fn();

jest.mock('../../context/SupabaseContext', () => ({
  useSupabase: jest.fn(() => ({
    isRecoveryMode: true,
    completeRecovery: mockCompleteRecovery,
    cancelRecovery: mockCancelRecovery,
  })),
}));

jest.mock('react-native/Libraries/Alert/Alert', () => ({
  alert: jest.fn(),
}));

jest.mock('@expo/vector-icons', () => ({
  Ionicons: () => null,
}));

jest.mock('../../theme/colors', () => ({
  colors: {
    primary: '#007AFF',
    background: '#F8FAFC',
    text: '#1E293B',
  },
}));

// Import SETELAH mock
import RecoveryModal from '../../components/RecoveryModal';

// ─── SUITE 1: Preservation 3.4 — Validasi panjang minimum tetap berjalan ──────
/**
 * **Validates: Requirements 3.4**
 *
 * handleUpdate dengan newPassword.length < 6 → Alert ditampilkan,
 * completeRecovery TIDAK dipanggil.
 * Perilaku ini harus tetap sama setelah perbaikan Bug C (tambah field konfirmasi).
 */
describe('Preservation 3.4 — Validasi panjang minimum password tetap berjalan', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCompleteRecovery.mockResolvedValue(undefined);
  });

  const shortPasswords = ['', 'a', 'ab', 'abc', 'abcd', 'abcde'];

  test.each(shortPasswords)(
    'password "%s" (panjang < 6) → Alert muncul, completeRecovery tidak dipanggil',
    async (shortPassword) => {
      const { UNSAFE_getAllByType, getByText } = render(<RecoveryModal />);
      const { TextInput } = require('react-native');
      const textInputs = UNSAFE_getAllByType(TextInput);

      // Isi KEDUA field dengan password yang sama (supaya validasi kecocokan lulus)
      // lalu validasi panjang minimum yang akan memblokir submit
      await act(async () => {
        fireEvent.changeText(textInputs[0], shortPassword);
        fireEvent.changeText(textInputs[1], shortPassword);
      });

      // Tekan simpan
      await act(async () => {
        fireEvent.press(getByText('Simpan Kata Sandi'));
      });

      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });

      // Alert harus muncul dengan pesan validasi panjang minimum
      // (validasi kecocokan sudah lulus karena kedua field sama)
      expect(Alert.alert).toHaveBeenCalledWith(
        'Error',
        'Password minimal 6 karakter.'
      );

      // completeRecovery tidak boleh dipanggil
      expect(mockCompleteRecovery).not.toHaveBeenCalled();
    }
  );
});

// ─── SUITE 2: Preservation 3.5 — Tombol "Batal" memanggil cancelRecovery ─────
/**
 * **Validates: Requirements 3.5**
 *
 * Tombol "Batal" di RecoveryModal harus memanggil cancelRecovery().
 * Perilaku ini harus tetap sama setelah perbaikan.
 */
describe('Preservation 3.5 — Tombol "Batal" memanggil cancelRecovery()', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('menekan tombol "Batal" memanggil cancelRecovery sekali', async () => {
    const { getByText } = render(<RecoveryModal />);

    await act(async () => {
      fireEvent.press(getByText('Batal'));
    });

    expect(mockCancelRecovery).toHaveBeenCalledTimes(1);
    expect(mockCompleteRecovery).not.toHaveBeenCalled();
  });

  it('menekan "Batal" tidak memproses password apapun', async () => {
    const { UNSAFE_getAllByType, getByText } = render(<RecoveryModal />);
    const { TextInput } = require('react-native');
    const textInputs = UNSAFE_getAllByType(TextInput);

    // Isi field dengan password valid terlebih dahulu
    await act(async () => {
      fireEvent.changeText(textInputs[0], 'validpass123');
    });

    // Tekan Batal (bukan Simpan)
    await act(async () => {
      fireEvent.press(getByText('Batal'));
    });

    // cancelRecovery dipanggil, completeRecovery tidak
    expect(mockCancelRecovery).toHaveBeenCalledTimes(1);
    expect(mockCompleteRecovery).not.toHaveBeenCalled();
  });
});
