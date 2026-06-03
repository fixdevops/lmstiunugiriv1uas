const mockResetPasswordForEmail = jest.fn(() => Promise.resolve({ error: null }));
const mockSetSession = jest.fn(() => Promise.resolve({ data: {}, error: null }));
const mockGetSession = jest.fn(() =>
  Promise.resolve({ data: { session: null }, error: null })
);
const mockOnAuthStateChange = jest.fn(() => ({
  data: { subscription: { unsubscribe: jest.fn() } },
}));
const mockUpdateUser = jest.fn(() => Promise.resolve({ error: null }));
const mockSignOut = jest.fn(() => Promise.resolve({ error: null }));
const mockSignInWithPassword = jest.fn(() =>
  Promise.resolve({ data: { user: null }, error: null })
);
const mockChannel = jest.fn(() => ({
  on: jest.fn().mockReturnThis(),
  subscribe: jest.fn(),
}));
const mockRemoveChannel = jest.fn();

const supabase = {
  auth: {
    resetPasswordForEmail: mockResetPasswordForEmail,
    setSession: mockSetSession,
    getSession: mockGetSession,
    onAuthStateChange: mockOnAuthStateChange,
    updateUser: mockUpdateUser,
    signOut: mockSignOut,
    signInWithPassword: mockSignInWithPassword,
  },
  channel: mockChannel,
  removeChannel: mockRemoveChannel,
  _mocks: {
    resetPasswordForEmail: mockResetPasswordForEmail,
    setSession: mockSetSession,
    getSession: mockGetSession,
    onAuthStateChange: mockOnAuthStateChange,
    updateUser: mockUpdateUser,
    signOut: mockSignOut,
    signInWithPassword: mockSignInWithPassword,
    channel: mockChannel,
    removeChannel: mockRemoveChannel,
  },
};

module.exports = { supabase };
