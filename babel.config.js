module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Example plugins
      'react-native-reanimated/plugin',
    ],
  };
};
