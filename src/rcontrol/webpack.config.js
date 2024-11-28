const HtmlWebpackPlugin = require('html-webpack-plugin');
const path = require('path');
const defaults = require('../../webpack.config');
const CopyPlugin = require('copy-webpack-plugin');
const sass = require('sass');

const paths = {
  ...defaults.paths,
  src: path.resolve(__dirname, 'src'),
  dist: path.resolve(__dirname, 'dist'),
  assets: path.resolve(__dirname, 'assets'),
};
module.exports = {
  ...defaults.config,
  context: path.resolve(__dirname, '..'),
  entry: `${paths.src}/index.ts`,
  output: {
    filename: 'bundle.js',
    path: path.resolve(__dirname, 'dist'),
  },
  devServer: {
    static: path.join(__dirname, 'dist'),
    watchFiles: [`${paths.src}/*`],
    port: 3001,
    open: false,
    hot: true,
  },
  plugins: [
    ...defaults.config.plugins,
    new HtmlWebpackPlugin({
      template: `${paths.src}/index.html`,
      filename: `${paths.dist}/index.html`,
      hash: true, // Cache busting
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
