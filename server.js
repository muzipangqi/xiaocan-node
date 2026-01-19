const express = require("express");
const axios = require("axios");
const cors = require("cors");
const https = require("https");

const app = express();
const PORT = process.env.PORT || 3000;
const TARGET_URL = "https://gw.xiaocantech.com";

// 中间件配置
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 创建自定义的https代理，禁用SSL证书验证
const httpsAgent = new https.Agent({
  rejectUnauthorized: false // 禁用SSL证书验证
});

// 伪造请求头配置
const FAKE_HEADERS = {
  Host: "gw.xiaocantech.com",
  Origin: "https://gw.xiaocantech.com",
  Referer: "https://gw.xiaocantech.com/",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
};

// 通用代理中间件
async function proxyRequest(req, res) {
  try {
    const { method, originalUrl, headers, body, query } = req;

    // 构建目标URL
    const targetUrl = `${TARGET_URL}${originalUrl}`;

    // 准备请求配置
    const config = {
      method: method,
      url: targetUrl,
      headers: {
        ...FAKE_HEADERS,
        // 保留原始的一些重要头信息
        // 'Content-Type': headers['content-type'] || 'application/json',
        // 'Accept': headers['accept'] || '*/*',
        // 'Accept-Encoding': headers['accept-encoding'] || 'gzip, deflate, br',
        // 'Accept-Language': headers['accept-language'] || 'zh-CN,zh;q=0.9,en;q=0.8'
        ...headers
      },
      params: query,
      data: body,
      timeout: 30000,
      // httpsAgent: httpsAgent // 使用自定义的https代理
      // 或者使用更简单的配置：
      // rejectUnauthorized: false // 直接禁用证书验证
    };

    console.log(`代理请求: ${method} ${originalUrl} -> ${targetUrl}`);

    console.log("config", config);

    // 发送请求到目标服务器
    const response = await axios(config);

    // 将目标服务器的响应返回给客户端
    res.status(response.status).set(response.headers).send(response.data);

    console.log(`请求成功: ${response.status}`);
  } catch (error) {
    console.error("代理请求失败:", error.message);
    if (error.response) {
      // 目标服务器返回了错误响应
      res
        .status(error.response.status)
        .set(error.response.headers)
        .send(error.response.data);
    } else if (error.request) {
      // 请求发送失败
      res.status(500).json({
        error: "无法连接到目标服务器",
        message: error.message
      });
    } else {
      // 其他错误
      res.status(500).json({
        error: "代理服务器内部错误",
        message: error.message
      });
    }
  }
}

// 设置所有路由的代理
app.all("*", proxyRequest);

// 健康检查端点
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "xiaocan-proxy",
    target: TARGET_URL,
    timestamp: new Date().toISOString()
  });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error("服务器错误:", err);
  res.status(500).json({
    error: "服务器内部错误",
    message: err.message
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 代理服务器运行在 http://localhost:${PORT}`);
  console.log(`🎯 目标地址: ${TARGET_URL}`);
  console.log(`📊 健康检查: http://localhost:${PORT}/health`);
});

module.exports = app;
