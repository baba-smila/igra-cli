const env = process.env.NODE_ENV;
const path = env == 'development' ? './src/' : './dist/cli/src/';

module.exports = {
  bin: 'igra',
  dirname: 'igra',
  commands: path + 'commands',
  helpClass: path + 'help',
  plugins: ['@oclif/plugin-help', '@oclif/plugin-plugins'],
  // Consider topics
};
