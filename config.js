// 配置文件
module.exports = {
  // 服务器配置
  server: {
    port: process.env.PORT || 3000,
    host: '0.0.0.0'
  },
  
  // 目标服务器配置
  target: {
    baseUrl: 'https://gw.xiaocantech.com',
    timeout: 30000
  },
  
  // 伪造头信息配置
  fakeHeaders: {
    'Host': 'gw.xiaocantech.com',
    'Origin': 'https://gw.xiaocantech.com', 
    'Referer': 'https://gw.xiaocantech.com/',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
  },
  
  // CORS配置
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
  }
};