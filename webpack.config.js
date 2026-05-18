const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

const common = {
  mode: 'development',
  target: 'electron-renderer',
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: { presets: ['@babel/preset-env', '@babel/preset-react'] },
        },
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
  resolve: { extensions: ['.js', '.jsx'] },
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].bundle.js',
  },
};

module.exports = [
  // ── Fenêtre sprite ──
  {
    ...common,
    entry: { sprite: './src/renderer/sprite-entry.js' },
    plugins: [
      new HtmlWebpackPlugin({
        template: './src/renderer/sprite.html',
        filename: 'sprite.html',
        chunks:   ['sprite'],
      }),
    ],
  },
  // ── Fenêtre panel notes ──
  {
    ...common,
    entry: { panel: './src/renderer/panel-entry.js' },
    plugins: [
      new HtmlWebpackPlugin({
        template: './src/renderer/panel.html',
        filename: 'panel.html',
        chunks:   ['panel'],
      }),
    ],
  },
  // ── Fenêtre bulle de dialogue ──
  {
    ...common,
    entry: { bubble: './src/renderer/bubble-entry.js' },
    plugins: [
      new HtmlWebpackPlugin({
        template: './src/renderer/bubble.html',
        filename: 'bubble.html',
        chunks:   ['bubble'],
      }),
    ],
  },
];
