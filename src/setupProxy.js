const { createProxyMiddleware } = require('http-proxy-middleware');

// Get target URL based on environment
const getProxyTarget = () => {
  const environment = process.env.REACT_APP_ENVIRONMENT || 'DEV';
  return environment === 'PROD'
    ? 'https://api.digitalvidyasaarthi.in'
    : 'http://localhost:4000';
};

module.exports = function(app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: getProxyTarget(),
      changeOrigin: true,
    })
  );
};