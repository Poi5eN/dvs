// Webpack optimization configuration for exam module
const path = require('path');
const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer');
const CompressionPlugin = require('compression-webpack-plugin');

module.exports = {
  // Code splitting configuration
  optimization: {
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        // Vendor libraries
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          chunks: 'all',
          priority: 10,
        },
        
        // Common exam components
        examCommon: {
          test: /[\\/]src[\\/](ADMINDASHBOARD|TEACHERDASHBOARD|STUDENTDASHBOARD|PARENTDASHBOARD)[\\/].*[\\/](Modern|Exams)[\\/]/,
          name: 'exam-common',
          chunks: 'all',
          priority: 5,
          minChunks: 2,
        },
        
        // Admin exam components
        adminExam: {
          test: /[\\/]src[\\/]ADMINDASHBOARD[\\/]Exams[\\/]/,
          name: 'admin-exam',
          chunks: 'all',
          priority: 3,
        },
        
        // Teacher exam components
        teacherExam: {
          test: /[\\/]src[\\/]TEACHERDASHBOARD[\\/](Modern|NewExam)[\\/]/,
          name: 'teacher-exam',
          chunks: 'all',
          priority: 3,
        },
        
        // Student exam components
        studentExam: {
          test: /[\\/]src[\\/]STUDENTDASHBOARD[\\/]Modern[\\/]/,
          name: 'student-exam',
          chunks: 'all',
          priority: 3,
        },
        
        // Parent exam components
        parentExam: {
          test: /[\\/]src[\\/]PARENTDASHBOARD[\\/]Modern[\\/]/,
          name: 'parent-exam',
          chunks: 'all',
          priority: 3,
        },
        
        // UI components
        uiComponents: {
          test: /[\\/]src[\\/]components[\\/]/,
          name: 'ui-components',
          chunks: 'all',
          priority: 2,
        },
        
        // Utilities
        utils: {
          test: /[\\/]src[\\/](utils|Network|config)[\\/]/,
          name: 'utils',
          chunks: 'all',
          priority: 2,
        },
        
        // Default
        default: {
          minChunks: 2,
          priority: -10,
          reuseExistingChunk: true,
        },
      },
    },
    
    // Runtime chunk
    runtimeChunk: {
      name: 'runtime',
    },
    
    // Minimize configuration
    minimize: true,
    minimizer: [
      // Terser for JS minification
      new (require('terser-webpack-plugin'))({
        terserOptions: {
          compress: {
            drop_console: process.env.NODE_ENV === 'production',
            drop_debugger: true,
            pure_funcs: ['console.log', 'console.info'],
          },
          mangle: {
            safari10: true,
          },
          format: {
            comments: false,
          },
        },
        extractComments: false,
      }),
      
      // CSS optimization
      new (require('css-minimizer-webpack-plugin'))(),
    ],
  },
  
  // Performance hints
  performance: {
    hints: 'warning',
    maxEntrypointSize: 512000, // 500kb
    maxAssetSize: 512000, // 500kb
    assetFilter: (assetFilename) => {
      return !assetFilename.endsWith('.map');
    },
  },
  
  // Plugins for optimization
  plugins: [
    // Bundle analyzer (only in development)
    ...(process.env.ANALYZE_BUNDLE === 'true' ? [
      new BundleAnalyzerPlugin({
        analyzerMode: 'static',
        openAnalyzer: false,
        reportFilename: 'bundle-report.html',
      })
    ] : []),
    
    // Gzip compression
    new CompressionPlugin({
      algorithm: 'gzip',
      test: /\.(js|css|html|svg)$/,
      threshold: 8192,
      minRatio: 0.8,
    }),
    
    // Brotli compression (if supported)
    new CompressionPlugin({
      filename: '[path][base].br',
      algorithm: 'brotliCompress',
      test: /\.(js|css|html|svg)$/,
      compressionOptions: {
        level: 11,
      },
      threshold: 8192,
      minRatio: 0.8,
    }),
  ],
  
  // Module resolution optimization
  resolve: {
    // Alias for shorter imports
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@components': path.resolve(__dirname, 'src/components'),
      '@utils': path.resolve(__dirname, 'src/utils'),
      '@config': path.resolve(__dirname, 'src/config'),
      '@contexts': path.resolve(__dirname, 'src/contexts'),
      '@admin': path.resolve(__dirname, 'src/ADMINDASHBOARD'),
      '@teacher': path.resolve(__dirname, 'src/TEACHERDASHBOARD'),
      '@student': path.resolve(__dirname, 'src/STUDENTDASHBOARD'),
      '@parent': path.resolve(__dirname, 'src/PARENTDASHBOARD'),
    },
    
    // Extensions to resolve
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
    
    // Modules to resolve
    modules: ['node_modules', path.resolve(__dirname, 'src')],
    
    // Symlinks
    symlinks: false,
  },
  
  // Module rules optimization
  module: {
    rules: [
      // JavaScript/JSX optimization
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: [
          {
            loader: 'babel-loader',
            options: {
              presets: [
                ['@babel/preset-env', {
                  targets: {
                    browsers: ['> 1%', 'last 2 versions'],
                  },
                  modules: false,
                  useBuiltIns: 'usage',
                  corejs: 3,
                }],
                '@babel/preset-react',
              ],
              plugins: [
                '@babel/plugin-syntax-dynamic-import',
                '@babel/plugin-proposal-class-properties',
                '@babel/plugin-transform-runtime',
                // React optimization plugins
                ['babel-plugin-styled-components', {
                  displayName: process.env.NODE_ENV !== 'production',
                  minify: process.env.NODE_ENV === 'production',
                }],
              ],
              cacheDirectory: true,
              cacheCompression: false,
            },
          },
        ],
      },
      
      // CSS optimization
      {
        test: /\.css$/,
        use: [
          process.env.NODE_ENV === 'production' 
            ? require('mini-css-extract-plugin').loader 
            : 'style-loader',
          {
            loader: 'css-loader',
            options: {
              importLoaders: 1,
              modules: {
                auto: true,
                localIdentName: process.env.NODE_ENV === 'production' 
                  ? '[hash:base64:5]' 
                  : '[name]__[local]--[hash:base64:5]',
              },
            },
          },
          {
            loader: 'postcss-loader',
            options: {
              postcssOptions: {
                plugins: [
                  require('tailwindcss'),
                  require('autoprefixer'),
                  ...(process.env.NODE_ENV === 'production' ? [
                    require('cssnano')({
                      preset: 'default',
                    }),
                  ] : []),
                ],
              },
            },
          },
        ],
      },
      
      // Image optimization
      {
        test: /\.(png|jpe?g|gif|svg|webp)$/i,
        type: 'asset',
        parser: {
          dataUrlCondition: {
            maxSize: 8 * 1024, // 8kb
          },
        },
        generator: {
          filename: 'images/[name].[hash:8][ext]',
        },
        use: [
          {
            loader: 'image-webpack-loader',
            options: {
              mozjpeg: {
                progressive: true,
                quality: 80,
              },
              optipng: {
                enabled: false,
              },
              pngquant: {
                quality: [0.65, 0.90],
                speed: 4,
              },
              gifsicle: {
                interlaced: false,
              },
              webp: {
                quality: 80,
              },
            },
          },
        ],
      },
    ],
  },
  
  // Cache configuration
  cache: {
    type: 'filesystem',
    buildDependencies: {
      config: [__filename],
    },
    cacheDirectory: path.resolve(__dirname, 'node_modules/.cache/webpack'),
  },
  
  // Experiments
  experiments: {
    topLevelAwait: true,
    asyncWebAssembly: true,
  },
};

// Performance monitoring
if (process.env.NODE_ENV === 'production') {
  module.exports.plugins.push(
    new (require('webpack-bundle-analyzer').BundleAnalyzerPlugin)({
      analyzerMode: 'static',
      openAnalyzer: false,
      reportFilename: 'bundle-report.html',
      generateStatsFile: true,
      statsFilename: 'bundle-stats.json',
    })
  );
}

// Development optimizations
if (process.env.NODE_ENV === 'development') {
  module.exports.optimization.removeAvailableModules = false;
  module.exports.optimization.removeEmptyChunks = false;
  module.exports.optimization.splitChunks = false;
}
