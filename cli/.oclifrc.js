const env = process.env.NODE_ENV;
const path = env == 'development' ? 'src' : 'dist/cli/src';

export default {
  bin: 'igra',
  root: `./${path}`,
  commands: `./${path}/commands`,
  helpClass: `./${path}/help.js`,
  plugins: ['@oclif/plugin-help'],
};