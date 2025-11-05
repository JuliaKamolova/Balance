const path = require('path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';

  return {
    entry: './src/app/index.tsx',
    output: {
      path: path.resolve(__dirname, 'dist'),
      publicPath: '/',
      filename: isProduction ? 'static/js/[name].[contenthash].js' : 'static/js/[name].js',
      chunkFilename: isProduction ? 'static/js/[name].[contenthash].chunk.js' : 'static/js/[name].chunk.js',
      assetModuleFilename: 'static/assets/[name][ext][query]',
      clean: true,
    },
    resolve: {
      extensions: ['.ts', '.tsx', '.js', '.jsx'],
      alias: {
        '@app': path.resolve(__dirname, 'src/app'),
        '@shared': path.resolve(__dirname, 'src/shared'),
        '@entities': path.resolve(__dirname, 'src/entities'),
        '@features': path.resolve(__dirname, 'src/features'),
        '@widgets': path.resolve(__dirname, 'src/widgets'),
        '@pages': path.resolve(__dirname, 'src/pages'),
        '@processes': path.resolve(__dirname, 'src/processes'),
      },
    },
    cache: { type: 'filesystem', buildDependencies: { config: [__filename] } },
    devtool: isProduction ? 'source-map' : 'eval-cheap-module-source-map',
    module: {
      rules: [
        {
          test: /\.[jt]sx?$/,
          exclude: /node_modules/,
          use: {
            loader: 'babel-loader',
            options: {
              cacheDirectory: true,
              cacheCompression: false,
              presets: [
                '@babel/preset-env',
                ['@babel/preset-react', { runtime: 'automatic' }],
                '@babel/preset-typescript',
              ],
            },
          },
        },
        { test: /\.css$/i, use: ['style-loader', 'css-loader', 'postcss-loader'] },
      ],
    },
    optimization: {
      splitChunks: { chunks: 'all' },
      runtimeChunk: 'single',
      moduleIds: 'deterministic',
    },
    plugins: [
      new HtmlWebpackPlugin({ template: 'public/index.html' }),
      new webpack.DefinePlugin({
        'process.env.REACT_APP_API_URL': JSON.stringify(process.env.REACT_APP_API_URL || 'http://localhost:3000/api'),
      }),
    ],
    devServer: {
      static: path.resolve(__dirname, 'public'),
      port: 5173,
      historyApiFallback: true,
      hot: true,
      open: false,
      client: { overlay: true, logging: 'warn' },
      watchFiles: ['src/**/*', 'public/index.html'],
    },
    stats: 'errors-warnings',
  };
};
