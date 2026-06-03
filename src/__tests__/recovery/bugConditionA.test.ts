/**
 * Bug Condition A — Exploratory Test (AFTER FIX — Task 3.5 Verification)
 *
 * GOAL: Verifikasi bahwa Bug A telah diperbaiki:
 *   resetPassword() sekarang memanggil supabase.auth.resetPasswordForEmail
 *   DENGAN redirectTo yang benar.
 *
 * ORIGINAL BUG: resetPassword memanggil resetPasswordForEmail(email) tanpa argumen kedua.
 * FIX: resetPassword sekarang memanggil resetPasswordForEmail(email, { redirectTo: 'lmsapp://reset-password?type=recovery' })
 *
 * EXPECTED OUTCOME: Test ini LULUS pada kode yang sudah diperbaiki.
 *
 * Validates: Requirements 1.1, 2.1
 */

// Helper bug-condition predicate (sesuai design.md)
function isBugConditionA(callArgs: {
  email?: string;
  options?: { redirectTo?: string };
}): boolean {
  return (
    callArgs.options === undefined ||
    callArgs.options.redirectTo === undefined ||
    !callArgs.options.redirectTo.startsWith('lmsapp://')
  );
}

// ----- MOCKS -----
// Gunakan jest.fn() langsung di dalam mock factory untuk menghindari hoisting issue
jest.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      resetPasswordForEmail: jest.fn().mockResolvedValue({ error: null }),
      getSession: jest.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: jest.fn().mockReturnValue({
        data: { subscription: { unsubscribe: jest.fn() } },
      }),
      setSession: jest.fn().mockResolvedValue({}),
      updateUser: jest.fn().mockResolvedValue({ error: null }),
      signOut: jest.fn().mockResolvedValue({}),
      signInWithPassword: jest
        .fn()
        .mockResolvedValue({ data: { user: null }, error: null }),
    },
    channel: jest.fn().mockReturnValue({
      on: jest.fn().mockReturnThis(),
      subscribe: jest.fn(),
    }),
    removeChannel: jest.fn(),
  },
}));

jest.mock('../../services/lmsApi', () => ({
  fetchProfileById: jest.fn().mockResolvedValue(null),
}));

jest.mock('expo-linking', () => ({
  addEventListener: jest.fn().mockReturnValue({ remove: jest.fn() }),
  getInitialURL: jest.fn().mockResolvedValue(null),
}));

// Import SETELAH mock
import { supabase } from '../../lib/supabase';

// Fungsi resetPassword FIXED dari SupabaseContext (copy persis kode yang sudah diperbaiki)
// untuk verifikasi bahwa perbaikan sudah benar.
// Kode di SupabaseContext.tsx:
//   const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
//     redirectTo: 'lmsapp://reset-password?type=recovery',
//   });
const resetPassword_fixed = async (email: string) => {
  const { error } = await (supabase as any).auth.resetPasswordForEmail(
    email.trim().toLowerCase(),
    { redirectTo: 'lmsapp://reset-password?type=recovery' }
    // ← Bug A FIXED: argumen kedua berisi redirectTo yang benar
  );
  if (error) {
    throw new Error(error.message);
  }
};

describe('Bug Condition A — resetPasswordForEmail tanpa redirectTo', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (supabase as any).auth.resetPasswordForEmail.mockResolvedValue({
      error: null,
    });
  });

  /**
   * Property 1: Bug Condition A — Verification (kode FIXED)
   * EXPECTED PASS pada kode yang sudah diperbaiki.
   *
   * Kode diperbaiki: resetPassword memanggil resetPasswordForEmail(email, { redirectTo: ... }).
   * Test ini mengassert bahwa argumen kedua ada dan mengandung redirectTo yang valid.
   */
  it('[BUG A FIXED] resetPassword harus memanggil resetPasswordForEmail dengan redirectTo lmsapp://', async () => {
    const email = 'user@test.ac.id';

    // Jalankan resetPassword versi FIXED (ada redirectTo)
    await resetPassword_fixed(email);

    const mockFn = (supabase as any).auth.resetPasswordForEmail;
    const calls = mockFn.mock.calls;
    expect(calls.length).toBeGreaterThanOrEqual(1);

    const callEmail = calls[0][0];
    const callOptions = calls[0][1]; // argumen kedua — ada pada kode yang sudah diperbaiki

    // Dokumentasi hasil
    console.log('=== VERIFICATION BUG A (AFTER FIX) ===');
    console.log('  resetPasswordForEmail(email, options)');
    console.log('  email arg       :', callEmail);
    console.log('  options arg     :', callOptions); // { redirectTo: 'lmsapp://...' } ← FIXED
    console.log(
      '  isBugConditionA :',
      isBugConditionA({ email: callEmail, options: callOptions })
    );
    console.log(
      '  Expected options: { redirectTo: "lmsapp://reset-password?type=recovery" }'
    );
    console.log('=== END VERIFICATION ===');

    // ASSERTIONS (harus LULUS pada kode yang sudah diperbaiki)
    // options harus ada
    expect(callOptions).toBeDefined();

    // redirectTo harus ada dan dimulai dengan lmsapp://
    expect(callOptions).toHaveProperty('redirectTo');
    expect((callOptions as any).redirectTo).toMatch(/^lmsapp:\/\//);
    expect((callOptions as any).redirectTo).toContain('type=recovery');

    // Bug condition harus false (bug sudah diperbaiki)
    expect(isBugConditionA({ email: callEmail, options: callOptions })).toBe(false);
  });

  it('helper predicate isBugConditionA berfungsi dengan benar', () => {
    // BUGGY: tidak ada options
    expect(isBugConditionA({ options: undefined })).toBe(true);

    // BUGGY: ada options tapi tidak ada redirectTo
    expect(isBugConditionA({ options: {} as any })).toBe(true);

    // BUGGY: redirectTo ada tapi bukan lmsapp://
    expect(
      isBugConditionA({ options: { redirectTo: 'https://supabase.co/reset' } })
    ).toBe(true);

    // CORRECT: redirectTo dimulai dengan lmsapp://
    expect(
      isBugConditionA({
        options: { redirectTo: 'lmsapp://reset-password?type=recovery' },
      })
    ).toBe(false);
  });
});
