const listeners = [];

const Linking = {
  addEventListener: jest.fn((event, handler) => {
    if (event === 'url') {
      listeners.push(handler);
    }
    return { remove: jest.fn() };
  }),
  getInitialURL: jest.fn(() => Promise.resolve(null)),
  _triggerUrl: (url) => {
    listeners.forEach((handler) => handler({ url }));
  },
  _reset: () => {
    listeners.length = 0;
  },
};

module.exports = Linking;
