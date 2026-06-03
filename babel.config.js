module.exports = function (api) {
  const isTest = api.env('test');

  // Gunakan cache berdasarkan environment agar tidak konflik dengan babel-preset-expo
  api.cache.using(() => isTest);

  if (isTest) {
    return {
      presets: [
        ['@babel/preset-env', { targets: { node: 'current' } }],
        '@babel/preset-typescript',
        ['@babel/preset-react', { runtime: 'automatic' }],
      ],
      plugins: ['@babel/plugin-transform-flow-strip-types'],
    };
  }

  return {
    presets: ['babel-preset-expo'],
  };
};
