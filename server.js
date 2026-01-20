// server/proxy.js
const express = require("express");
const cors = require("cors");
const { createProxyMiddleware } = require("http-proxy-middleware");
const helmet = require("helmet");

const app = express();

// 安全中间件
app.use(
  helmet({
    contentSecurityPolicy: false // 可以在生产环境根据需要配置
  })
);

// 允许所有来源的CORS（根据需求调整）
app.use(
  cors({
    origin: "*", // 或者指定你的前端域名
    credentials: false
  })
);

// 代理配置
const API_URL = "https://gw.xiaocantech.com";

// 创建代理中间件
const proxyOptions = {
  target: API_URL,
  changeOrigin: true, // 关键：修改请求头中的origin为目标服务器
  pathRewrite: {
    "^/api": "" // 移除路径中的/api前缀
  },
  onProxyReq: (proxyReq, req, res) => {
    console.log('proxy',new URL(API_URL));
    // 修改或移除可能引起问题的请求头
    proxyReq.removeHeader("referer");
    proxyReq.removeHeader("host");

    // 如果需要，设置特定的请求头
    proxyReq.setHeader("X-Forwarded-For", req.ip);
    proxyReq.setHeader("X-Forwarded-Host", req.get("host"));

    // 对于某些API，可能需要特定的host头
    proxyReq.setHeader("host", new URL(API_URL).host);
    proxyReq.setHeader("origin", new URL(API_URL).origin);
    proxyReq.setHeader("referer", new URL(API_URL).origin);
  },
  onProxyRes: (proxyRes, req, res) => {
    // 处理响应头
    proxyRes.headers["access-control-allow-origin"] = "*";

    // 移除可能引起问题的响应头
    delete proxyRes.headers["x-frame-options"];
  }
};

// 设置代理路由
app.all("/rpc", createProxyMiddleware(proxyOptions));
// app.use("/api", );

// 健康检查端点
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK" });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 代理服务器运行在 http://localhost:${PORT}`);
  console.log(`📊 健康检查: http://localhost:${PORT}/health`);
});
