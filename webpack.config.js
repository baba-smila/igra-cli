const TSPathsPlugin = require('tsconfig-paths-webpack-plugin');
const webpack = require('webpack');
const sass = require('sass');
const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');

const paths = {
  commonAssets: path.resolve(__dirname, 'assets'),
};
const copy = {
  to:
    (to) =>
    ({ absoluteFilename }) => {
      return to + absoluteFilename.split(to)[1].replace(/\.scss$/, '.css');
    },
  transform: (content, path) => {
    if (path.endsWith('.scss')) return sass.compile(path).css;
    return content;
  },
};

module.exports = {
  copy,
  config: {
    mode: 'development',
    target: 'web',
    devtool: 'eval-source-map',
    plugins: [
      // new StrictPlugin(),
      new webpack.IgnorePlugin({
        resourceRegExp: /opencv4nodejs|readable-stream|from2|tfjs-node/,
      }),
      new webpack.DefinePlugin({
        'process.env': {
          WEBPACK: 'true',
        },
      }),
      new CopyPlugin({
        patterns: [
          {
            from: paths.commonAssets,
            to: copy.to('assets'),
            transform: copy.transform,
          },
        ],
      }),
    ],
    externals: ['opencv4nodejs'],
    resolve: {
      extensions: ['.tsx', '.ts', '.js', '.jsx'],
      // extensionAlias: {
      //   '.js': ['.ts'],
      //   '.mjs': ['.mts'],
      //   '.jsx': ['.tsx'],
      // },
      plugins: [new TSPathsPlugin()],
      fallback: {
        stream: false,
        util: false,
        'class-validator': false,
        'class-transformer': false,
        '@nestjs/common': false,
        'readable-stream': false,
        'node-gyp': false,
        'node-pre-gyp': false,
        '@tensorflow/tfjs-node': false,
        '@tensorflow/tfjs-node-gpu': false,
        assert: false,
        opencv4nodejs: false,
        camera: false,
        buffer: false,
        os: false,
        path: false,
        fs: false,
        child_process: false,
        url: false,
        crypto: false,
        http: false,
        https: false,
        net: false,
        tls: false,
        constants: false,
        dns: false,
        zlib: false,
        nock: false,
      },
    },
  },
};
