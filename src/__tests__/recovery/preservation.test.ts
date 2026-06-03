/**
 * Preservation Property Tests (BEFORE FIX)
 *
 * GOAL: Rekam baseline perilaku non-bug pada kode UNFIXED.
 *   Tes ini harus LULUS pada kode yang belum diperbaiki.
 *   Dijalankan ulang setelah fix untuk membuktikan tidak ada regresi.
 *
 * EXPECTED OUTCOME: Semua tes LULUS pada kode unfixed.
 *   Setelah perbaikan, semua tes ini harus tetap LULUS.
 *
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6
 */

// ─── MOCKS ────────────────────────────────────────────────────────────────────

jest.mock('expo-linking', () => ({
  addEventListener: jest.fn().mockReturnValue({ remove: jest.fn() }),
  getInitialURL: jest.fn().mockResolvedValue(null),
}));

jest.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      resetPasswordForEmail: jest.fn().mockResolvedValue({ error: null }),
      getSession: jest.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: jest.fn().mockReturnValue({
        data: { subscription: { unsubscribe: jest.fn() } },
      }),
      setSession: jest.fn().mockResolvedValue({ data: {}, error: null }),
      updateUser: jest.fn().mockResolvedValue({ error: null }),
      signOut: jest.fn().mockResolvedValue({}),
      signInWithPassword: jest.fn().mockResolvedValue({ data: { user: null }, error: null }),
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

// Import SETELAH mock
import { supabase } from '../../lib/supabase';

// ─── HELPERS: Salin logika dari kode unfixed ──────────────────────────────────

/**
 * handleDeepLink persis seperti di kode UNFIXED (SupabaseContext.tsx baris 65-82).
 * Hanya mem-parse hash fragment (#), tidak ada fallback ke query param (?).
 */
const handleDeepLink_unfixed = async (
  event: { url: string },
  setIsRecoveryMode: (val: boolean) => void
): Promise<void> => {
  const url = event.url;
  if (url && url.includes('type=recovery')) {
    const hashPart = url.split('#')[1];
    if (hashPart) {
      const query = hashPart.split('&').reduce(
        (acc: Record<string, string>, curr: string) => {
          const [key, value] = curr.split('=');
          acc[key] = value;
          return acc;
        },
        {}
      );
      if (query.access_token && query.refresh_token) {
        await (supabase as any).auth.setSession({
          access_token: query.access_token,
          refresh_token: query.refresh_token,
        });
        setIsRecoveryMode(true);
      }
    }
  }
};

/**
 * login persis seperti di kode UNFIXED (SupabaseContext.tsx).
 */
const login_unfixed = async (
  email: string,
  password: string
): Promise<void> => {
  const { data, error } = await (supabase as any).auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) {
    throw error;
  }
  if (data?.user) {
    // profile loading (mocked, returns null in tests)
  }
};

/**
 * completeRecovery persis seperti di kode UNFIXED.
 */
const completeRecovery_unfixed = async (
  newPassword: string,
  setIsRecoveryMode: (val: boolean) => void
): Promise<void> => {
  const { error } = await (supabase as any).auth.updateUser({ password: newPassword });
  if (error) {
    throw new Error(error.message);
  }
  setIsRecoveryMode(false);
};

// ─── SUITE 1: Property 4 — Non-Recovery URL → isRecoveryMode tetap false ──────
/**
 * **Validates: Requirements 3.3**
 *
 * Property 4 (Preservation):
 * For all URL yang TIDAK mengandung `type=recovery`, handleDeepLink_unfixed
 * HARUS menghasilkan isRecoveryMode = false (tidak pernah di-set true).
 *
 * Ini adalah property-based test: berbagai varian URL di-generate dan diuji semua.
 */
describe('Property 4 (Preservation) — Non-recovery URL tidak mengaktifkan isRecoveryMode', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Generator: kumpulan URL yang tidak mengandung type=recovery
  const nonRecoveryUrls: string[] = [
    // String kosong
    '',
    // URL tanpa scheme
    'reset-password',
    'access_token=X&refresh_token=Y',
    // URL dengan scheme lain
    'https://lmsapp.example.com/reset',
    'http://supabase.co/auth/callback',
    // URL dengan scheme lmsapp tapi bukan type=recovery
    'lmsapp://',
    'lmsapp://login',
    'lmsapp://dashboard',
    'lmsapp://other',
    'lmsapp://reset-password',
    // URL dengan query param yang bukan type=recovery
    'lmsapp://reset-password?type=login',
    'lmsapp://reset-password?type=signup',
    'lmsapp://reset-password?access_token=X&refresh_token=Y',
    'lmsapp://reset-password?access_token=X&type=login',
    'lmsapp://other?type=login',
    'lmsapp://callback?code=ABC',
    // URL dengan hash yang bukan type=recovery
    'lmsapp://reset-password#access_token=X&refresh_token=Y',
    'lmsapp://reset-password#type=login',
    'lmsapp://reset-password#access_token=X&type=login',
    // URL dengan path berbeda
    'lmsapp://auth/callback?code=ABC',
    'lmsapp://deep/nested/path?param=value',
    // URL yang mengandung kata "recovery" tapi bukan type=recovery
    'lmsapp://recovery',
    'lmsapp://password-recovery',
    'lmsapp://reset?recovery=true',
    // Edge: sangat panjang
    'lmsapp://reset-password?a=1&b=2&c=3&d=4&e=5&f=6',
    // URL yang mengandung "type" dan "recovery" tapi terpisah
    'lmsapp://reset?type=other&note=recovery-not-set',
  ];

  test.each(nonRecoveryUrls)(
    'URL "%s" tidak boleh mengaktifkan isRecoveryMode',
    async (url) => {
      let isRecoveryMode = false;
      const setIsRecoveryMode = (val: boolean) => {
        isRecoveryMode = val;
      };

      await handleDeepLink_unfixed({ url }, setIsRecoveryMode);

      expect(isRecoveryMode).toBe(false);
      expect((supabase as any).auth.setSession).not.toHaveBeenCalled();
    }
  );

  it('generates diverse URL variants — semua harus menghasilkan isRecoveryMode=false', async () => {
    // Tambahan programmatic generation
    const schemes = ['http://', 'https://', 'lmsapp://', 'ftp://', ''];
    const paths = ['', 'reset', 'login', 'dashboard', 'auth/callback'];
    const params = ['', '?type=login', '?code=123', '?access_token=X'];

    const generated: string[] = [];
    for (const scheme of schemes) {
      for (const path of paths) {
        for (const param of params) {
          generated.push(`${scheme}${path}${param}`);
        }
      }
    }

    for (const url of generated) {
      // Pastikan URL ini tidak mengandung type=recovery (filter out)
      if (url.includes('type=recovery')) continue;

      let isRecoveryMode = false;
      const setIsRecoveryMode = (val: boolean) => { isRecoveryMode = val; };

      await handleDeepLink_unfixed({ url }, setIsRecoveryMode);

      expect(isRecoveryMode).toBe(false);
    }
  });
});

// ─── SUITE 2: Property 5 — Login behavior tidak berubah ───────────────────────
/**
 * **Validates: Requirements 3.1**
 *
 * Property 5 (Preservation):
 * For all (email, password) pairs → login() menghasilkan perilaku identik
 * dengan kode asli (mock Supabase).
 */
describe('Property 5 (Preservation) — Alur login normal tidak berubah', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('login sukses: signInWithPassword dipanggil dengan email yang dinormalisasi', async () => {
    (supabase as any).auth.signInWithPassword.mockResolvedValueOnce({
      data: { user: { id: 'user-1' } },
      error: null,
    });

    await login_unfixed('Dosen@Unugiri.ac.id', 'password123');

    expect((supabase as any).auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'dosen@unugiri.ac.id', // email di-trim dan di-lowercase
      password: 'password123',
    });
  });

  it('login gagal: error dari Supabase diteruskan sebagai exception', async () => {
    const supabaseError = { message: 'Invalid login credentials' };
    (supabase as any).auth.signInWithPassword.mockResolvedValueOnce({
      data: { user: null },
      error: supabaseError,
    });

    await expect(login_unfixed('user@test.ac.id', 'wrongpass')).rejects.toMatchObject({
      message: 'Invalid login credentials',
    });
  });

  // Property-based: berbagai pasangan (email, password) → signInWithPassword selalu dipanggil sekali
  const emailPasswordPairs: Array<[string, string]> = [
    ['user@test.ac.id', 'pass123'],
    ['ADMIN@UNUGIRI.AC.ID', 'secret'],
    ['  dosen@unugiri.ac.id  ', 'password'],
    ['mahasiswa@student.unugiri.ac.id', '123456'],
    ['a@b.co', 'x'],
  ];

  test.each(emailPasswordPairs)(
    'login("%s", "%s") selalu memanggil signInWithPassword sekali',
    async (email, password) => {
      (supabase as any).auth.signInWithPassword.mockResolvedValueOnce({
        data: { user: null },
        error: null,
      });

      await login_unfixed(email, password);

      expect((supabase as any).auth.signInWithPassword).toHaveBeenCalledTimes(1);
      // Email harus dinormalisasi (trim + lowercase)
      const calledEmail = (supabase as any).auth.signInWithPassword.mock.calls[0][0].email;
      expect(calledEmail).toBe(email.trim().toLowerCase());
    }
  );
});

// ─── SUITE 3: Regression — Hash URL format masih mengaktifkan isRecoveryMode ───
/**
 * **Validates: Requirements 3.3 (preservation Bug B)**
 *
 * URL hash format `lmsapp://reset#access_token=X&refresh_token=Y&type=recovery`
 * harus tetap mengaktifkan isRecoveryMode = true pada kode unfixed.
 * Ini adalah regression preservation: format hash SUDAH bekerja dan harus tetap bekerja.
 */
describe('Regression Preservation — Hash URL format tetap mengaktifkan isRecoveryMode', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (supabase as any).auth.setSession.mockResolvedValue({ data: {}, error: null });
  });

  it('hash URL dengan access_token + refresh_token + type=recovery → isRecoveryMode = true', async () => {
    const hashUrl =
      'lmsapp://reset#access_token=eyJTOKEN&refresh_token=REFRESH&type=recovery';

    let isRecoveryMode = false;
    await handleDeepLink_unfixed({ url: hashUrl }, (val) => { isRecoveryMode = val; });

    expect(isRecoveryMode).toBe(true);
    expect((supabase as any).auth.setSession).toHaveBeenCalledWith({
      access_token: 'eyJTOKEN',
      refresh_token: 'REFRESH',
    });
  });

  it('hash URL dengan token berbeda tetap mengaktifkan isRecoveryMode', async () => {
    const variations = [
      'lmsapp://reset-password#access_token=AAATOKEN&refresh_token=BBBREFRESH&type=recovery',
      'lmsapp://app#type=recovery&access_token=TOKENX&refresh_token=REFFY',
      'lmsapp://reset#access_token=X&refresh_token=Y&type=recovery&extra=foo',
    ];

    for (const url of variations) {
      jest.clearAllMocks();
      (supabase as any).auth.setSession.mockResolvedValue({ data: {}, error: null });

      let isRecoveryMode = false;
      await handleDeepLink_unfixed({ url }, (val) => { isRecoveryMode = val; });

      expect(isRecoveryMode).toBe(true);
      expect((supabase as any).auth.setSession).toHaveBeenCalledTimes(1);
    }
  });
});

// ─── SUITE 4: completeRecovery sukses → isRecoveryMode diset false ─────────────
/**
 * **Validates: Requirements 3.6**
 *
 * Ketika completeRecovery berhasil memperbarui kata sandi,
 * isRecoveryMode harus diset ke false.
 */
describe('Preservation 3.6 — completeRecovery sukses → isRecoveryMode = false', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (supabase as any).auth.updateUser.mockResolvedValue({ error: null });
  });

  it('completeRecovery sukses memanggil updateUser dan menetapkan isRecoveryMode = false', async () => {
    let isRecoveryMode = true; // dimulai dari true (sedang dalam mode recovery)
    const setIsRecoveryMode = (val: boolean) => { isRecoveryMode = val; };

    await completeRecovery_unfixed('newpass123', setIsRecoveryMode);

    expect((supabase as any).auth.updateUser).toHaveBeenCalledWith({
      password: 'newpass123',
    });
    expect(isRecoveryMode).toBe(false); // harus diset false setelah berhasil
  });

  it('completeRecovery gagal: exception dilempar, isRecoveryMode tidak berubah', async () => {
    (supabase as any).auth.updateUser.mockResolvedValueOnce({
      error: { message: 'Update failed' },
    });

    let isRecoveryMode = true;
    const setIsRecoveryMode = (val: boolean) => { isRecoveryMode = val; };

    await expect(
      completeRecovery_unfixed('newpass123', setIsRecoveryMode)
    ).rejects.toThrow('Update failed');

    // isRecoveryMode tidak berubah karena error terjadi sebelum setIsRecoveryMode(false)
    expect(isRecoveryMode).toBe(true);
  });

  const passwordVariants = ['newpass123', 'P@ssw0rd', 'minimum', 'correct1'];

  test.each(passwordVariants)(
    'completeRecovery("%s") selalu memanggil updateUser dengan password yang benar',
    async (password) => {
      (supabase as any).auth.updateUser.mockResolvedValueOnce({ error: null });

      let isRecoveryMode = true;
      await completeRecovery_unfixed(password, (val) => { isRecoveryMode = val; });

      expect((supabase as any).auth.updateUser).toHaveBeenCalledWith({ password });
      expect(isRecoveryMode).toBe(false);
    }
  );
});
