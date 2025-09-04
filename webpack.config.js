const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const fs = require('fs');

module.exports = {
  entry: './src/index.tsx',
  mode: 'development',
  devtool: 'source-map',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'bundle.js',
    clean: true,
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js'],
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './public/index.html',
    }),
  ],
  devServer: {
    static: {
      directory: path.join(__dirname, 'public'),
    },
    compress: true,
    port: 3001,
    open: true,
    setupMiddlewares: (middlewares, devServer) => {
      // API endpoint to list STL files
      devServer.app.get('/api/stl-files', (req, res) => {
        try {
          const dataDir = path.join(__dirname, 'public', 'data');
          if (!fs.existsSync(dataDir)) {
            return res.json([]);
          }
          const files = fs.readdirSync(dataDir);
          const stlFiles = files.filter(file => 
            file.toLowerCase().endsWith('.stl')
          );
          res.json(stlFiles);
        } catch (error) {
          console.error('Error reading STL files:', error);
          res.status(500).json({ error: 'Failed to read STL files' });
        }
      });
      return middlewares;
    },
  },
};