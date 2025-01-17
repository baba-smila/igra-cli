const env = process.env.NODE_ENV;
const path = env == 'development' ? './src/' : './dist/cli/src/';

export default {
  bin: 'igra',
  dirname: 'igra',
  commands: path + 'commands',
  helpClass: path + 'help',
  plugins: ['@oclif/plugin-help'],
  // CONSIDER: CLI Topics
};
