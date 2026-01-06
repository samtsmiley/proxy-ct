// index.js
const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const cors = require("cors");

const app = express();

// Enable CORS for multiple origins (add more as needed)
// app.use(
//   cors({
//     origin: [
//       "http://localhost:3000",
//       "http://localhost:3001",
//       "http://localhost:3002",
//       // Add other dev server ports as needed
//     ],
//     credentials: true,
//   })
// );
// app.use(
//   cors({
//     origin: [
//       "http://localhost:3000",
//       "http://localhost:3001",
//       "http://localhost:3002",
//     ],
//     credentials: true,
//     // allowedHeaders: ["Content-Type", "Authorization", "ct-wms-company-id"],
//     // exposedHeaders: ["ct-wms-company-id"],
//   })
// );

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // allow server-to-server
    if (origin.startsWith('http://192.168.')) {
      return callback(null, true);
    }
    if (['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002'].includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));

// Log every request to the console
app.use((req, res, next) => {
  console.log(`Incoming request: ${req.method} ${req.originalUrl}`);
  next();
});

// WMS API Proxy - handles /api/* requests from your authApi
app.use(
  "/api",
  createProxyMiddleware({
    target: "http://localhost:8080/wms-services-v1/api",
    changeOrigin: true,
    logLevel: "debug",
    onProxyReq: (proxyReq, req, res) => {
      const outgoingUrl = `http://localhost:8080/wms-services-v1/api${req.url}`;
      console.log(`➡️  Proxying to: ${req.method} ${outgoingUrl}`);
    },
  })
);

// Original WMS API Proxy (keep this for backward compatibility)
app.use(
  "/wms-services-v1/api",
  createProxyMiddleware({
    target: "http://localhost:8080",
    changeOrigin: true,
    logLevel: "debug",
    onProxyReq: (proxyReq, req, res) => {
      console.log(
        `Proxying: ${req.method} ${req.url} -> http://localhost:8080${req.url}`
      );
    },
  })
);

// You can add more API proxies here for other services
// app.use('/other-api', createProxyMiddleware({
//   target: 'http://localhost:9000',
//   changeOrigin: true,
// }));

const PORT = process.env.PORT || 8081;
// app.listen(PORT, () => {
//   console.log(`🚀 API Proxy server running on http://localhost:${PORT}`);
//   console.log(`📡 Proxying /wms-services-v1/api/* to http://localhost:8080`);
// });

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Proxy running on port ${PORT}`);
});
