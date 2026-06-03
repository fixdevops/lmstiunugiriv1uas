/**
 * Bug Condition C — Exploratory Test (BEFORE FIX)
 *
 * GOAL: Surfacekan counterexample yang membuktikan Bug C ada:
 *   RecoveryModal tidak memiliki field konfirmasi kata sandi.
 *   completeRecovery dipanggil tanpa validasi kecocokan.
 *
 * EXPECTED OUTCOME: Test ini GAGAL pada kode yang belum diperbaiki.
 *   Kegagalan membuktikan bug ada.
 *
 * COUNTEREXAMPLE yang diharapkan:
 *   - Hanya ada SATU TextInput (bukan dua)
 *   - completeRecovery dipanggil meski confirmPassword tidak diisi
 *   - isBugConditionC(componentState) === true
 *
 * Validates: Requirements 1.3
 */

import React from 'react';
import { render, fireEvent, act, waitFor } from '@testing-library/react-native';
import { TextInput } from 'react-native';

// Helper bug-condition predicate
function isBugConditionC(componentState: {
  confirmPasswordFieldRendered: boolean;
  confirmPassword?: string;
}): boolean {
  return (
    !componentState.confirmPasswordFieldRendered ||
    componentState.confirmPassword === undefined
  );
}

// ----- MOCKS -----
// Buat mock completeRecovery yang dapat di-inspect dari luar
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

// Mock @expo/vector-icons
jest.mock('@expo/vector-icons', () => ({
  Ionicons: () => null,
}));

// Mock colors
jest.mock('../../theme/colors', () => ({
  colors: {
    primary: '#007AFF',
    background: '#F8FAFC',
    text: '#1E293B',
  },
}));

// Import SETELAH mock
import RecoveryModal from '../../components/RecoveryModal';

describe('Bug Condition C — RecoveryModal tidak memiliki field konfirmasi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCompleteRecovery.mockResolvedValue(undefined);
  });

  /**
   * Property 1: Bug Condition C — Subtest 1
   * EXPECTED FAILURE pada kode unfixed.
   *
   * Kode asli: RecoveryModal hanya memiliki SATU TextInput.
   * Test ini mengassert ada DUA TextInput (password + konfirmasi).
   */
  it('[BUG C] RecoveryModal harus menampilkan dua TextInput (password + konfirmasi)', () => {
    const { UNSAFE_getAllByType } = render(<RecoveryModal />);

    const textInputs = UNSAFE_getAllByType(TextInput);

    console.log('=== COUNTEREXAMPLE BUG C (subtest 1) ===');
    console.log(
      '  TextInput count  :',
      textInputs.length,
      '(seharusnya >= 2)'
    );
    console.log(
      '  isBugConditionC  :',
      isBugConditionC({
        confirmPasswordFieldRendered: textInputs.length >= 2,
        confirmPassword: textInputs.length >= 2 ? '' : undefined,
      })
    );
    console.log('  Counterexample   : hanya ada 1 TextInput — field konfirmasi tidak dirender');
    console.log('=== END COUNTEREXAMPLE ===');

    // ASSERTION (akan GAGAL pada kode unfixed: hanya ada 1 TextInput)
    expect(textInputs.length).toBeGreaterThanOrEqual(2); // ← GAGAL: textInputs.length === 1
  });

  /**
   * Property 1: Bug Condition C — Subtest 2
   * EXPECTED FAILURE pada kode unfixed.
   *
   * Test: isi hanya satu field (newPassword='abc123'), biarkan confirmPassword='',
   * assert completeRecovery TIDAK dipanggil.
   *
   * Kode asli: langsung memanggil completeRecovery karena tidak ada validasi konfirmasi.
   * Ketika newPassword.length >= 6, completeRecovery AKAN dipanggil (BUG).
   */
  it('[BUG C] completeRecovery tidak boleh dipanggil jika confirmPassword kosong', async () => {
    const { UNSAFE_getAllByType, getByText } = render(<RecoveryModal />);

    const textInputs = UNSAFE_getAllByType(TextInput);

    // Isi hanya field pertama (password baru) dengan password valid (>= 6 chars)
    await act(async () => {
      fireEvent.changeText(textInputs[0], 'abc123');
    });

    // Jika ada field kedua (konfirmasi), BIARKAN KOSONG
    // (kode unfixed tidak punya field ini)

    // Tekan tombol simpan
    await act(async () => {
      fireEvent.press(getByText('Simpan Kata Sandi'));
    });

    // Beri waktu async operations selesai
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50));
    });

    console.log('=== COUNTEREXAMPLE BUG C (subtest 2) ===');
    console.log(
      '  completeRecovery called:',
      mockCompleteRecovery.mock.calls.length > 0,
      '(seharusnya false — tidak boleh dipanggil jika confirmPassword kosong)'
    );
    if (mockCompleteRecovery.mock.calls.length > 0) {
      console.log(
        '  Called with:',
        mockCompleteRecovery.mock.calls[0]
      );
    }
    console.log(
      '  Counterexample: completeRecovery dipanggil dengan "abc123" tanpa konfirmasi (Bug C)'
    );
    console.log('=== END COUNTEREXAMPLE ===');

    // ASSERTION (akan GAGAL pada kode unfixed):
    // completeRecovery tidak boleh dipanggil jika confirmPassword tidak diisi
    expect(mockCompleteRecovery).not.toHaveBeenCalled(); // ← GAGAL pada kode unfixed
  });

  it('helper predicate isBugConditionC berfungsi dengan benar', () => {
    // BUG: field konfirmasi tidak dirender
    expect(
      isBugConditionC({ confirmPasswordFieldRendered: false })
    ).toBe(true);

    // BUG: field ada tapi state confirmPassword tidak terdefinisi
    expect(
      isBugConditionC({
        confirmPasswordFieldRendered: true,
        confirmPassword: undefined,
      })
    ).toBe(true);

    // CORRECT: field dirender dan ada state confirmPassword
    expect(
      isBugConditionC({
        confirmPasswordFieldRendered: true,
        confirmPassword: '',
      })
    ).toBe(false);

    expect(
      isBugConditionC({
        confirmPasswordFieldRendered: true,
        confirmPassword: 'abc123',
      })
    ).toBe(false);
  });
});
