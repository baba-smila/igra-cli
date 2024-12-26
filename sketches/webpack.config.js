const path = require('path');
const defaults = require('../webpack.config');
const HTMLPlugin = require('html-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');
const tstReflectTransform = require('tst-reflect-transformer').default;

// TODO: Merge webpack.configs
// TODO: Workout asset loading and sass loading
const defaultSketch = 'demo';
const src = path.resolve(__dirname, 'src');
const dist = path.resolve(__dirname, 'dist');
const paths = {
  ...defaults.paths,
  assets: path.resolve(__dirname, 'assets'),
  sketches: `${src}/sketches`,
  rcontrol: `${src}/rcontrol`,
};

module.exports = (env) => {
  const entry = env?.entry != 'undefined' && env.entry;
  const entryFile =
    (entry && `${paths.sketches}/${entry}/${entry}.ts`) ||
    `${paths.sketches}/${defaultSketch}/${defaultSketch}.ts`;

  return {
    ...defaults.config,
    context: path.resolve(__dirname, '..'),
    entry: {
      sketch: entryFile,
      rcontrol: `${paths.rcontrol}/rcontrol.ts`,
    }, // Default entry file if none is provided
    output: {
      filename: '[name].js',
      path: dist,
    },
    devServer: {
      static: dist,
      watchFiles: [`${src}/*`],
      port: 3000,
      open: false,
      hot: true,
    },
    externals: [
      {
        tstReflect: 'tst-reflect',
      },
    ],
    module: {
      rules: [
        {
          test: /\.(ts|tsx)$/,
          exclude: [/node_modules/],
          use: [
            {
              loader: 'ts-loader',
              options: {
                configFile: path.join(__dirname, 'tsconfig.json'),
                transpileOnly: true,
                // TODO: Try making this work
                getCustomTransformers: (program) => ({
                  before: [tstReflectTransform(program, {})],
                }),
              },
            },
          ],
        },
      ],
    },
    plugins: [
      ...defaults.config.plugins,
      new HTMLPlugin({
        template: `${src}/index.html`,
        filename: `${dist}/index.html`,
        chunks: ['sketch'],
      }),
      new HTMLPlugin({
        template: `${paths.rcontrol}/index.html`,
        filename: `${paths.rcontrol.replace(src, dist)}/index.html`,
        chunks: ['rcontrol'],
      }),
      new CopyPlugin({
        patterns: [
          {
            from: paths.assets,
            to: defaults.copy.to('assets'),
            transform: defaults.copy.transform,
          },
        ],
      }),
    ],
  };
};
