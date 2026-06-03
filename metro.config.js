const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Exclude 'ws' from React Native bundle — Supabase menggunakan WebSocket native
config.resolver = {
  ...config.resolver,
  resolveRequest: (context, moduleName, platform) => {
    if (moduleName === 'ws') {
      // Return empty module untuk React Native/Web
      return {
        type: 'empty',
      };
    }
    // Default resolver
    return context.resolveRequest(context, moduleName, platform);
  },
};

module.exports = config;
