# 小灿科技接口代理服务器

这是一个Node.js + Express代理服务器，用于转发Web端接口请求到目标地址 `https://gw.xiaocantech.com`。

## 功能特性

- ✅ 支持所有HTTP方法（GET、POST、PUT、DELETE等）
- ✅ 自动转发请求头和请求体数据
- ✅ 伪造Host、Origin、Referer等请求头
- ✅ 支持CORS跨域请求
- ✅ 错误处理和日志记录
- ✅ 健康检查端点

## 安装和运行

### 1. 安装依赖
```bash
npm install
```

### 2. 启动服务器
```bash
# 生产环境
npm start

# 开发环境（需要安装nodemon）
npm run dev
```

### 3. 测试代理
服务器启动后，访问以下地址进行测试：

- 健康检查：http://localhost:3000/health
- 代理测试：http://localhost:3000/你的接口路径

## 使用示例

### 前端调用示例
```javascript
// 原本直接调用目标服务器
// axios.get('https://gw.xiaocantech.com/api/data')

// 现在通过代理服务器调用
axios.get('http://localhost:3000/api/data', {
  headers: {
    'Authorization': 'Bearer your-token',
    'Content-Type': 'application/json'
  }
})
.then(response => {
  console.log(response.data);
})
.catch(error => {
  console.error('请求失败:', error);
});
```

### API接口说明

所有发送到代理服务器的请求都会被转发到目标地址 `https://gw.xiaocantech.com`。

**请求流程：**
1. 客户端 → 代理服务器（http://localhost:3000）
2. 代理服务器 → 目标服务器（https://gw.xiaocantech.com）
3. 目标服务器响应 → 代理服务器 → 客户端

## 配置说明

可以在 `config.js` 文件中修改以下配置：

- 服务器端口号
- 目标服务器地址
- 伪造的请求头信息
- CORS跨域设置

## 注意事项

1. 代理服务器会保留原始请求的 `Authorization` 头
2. 会自动转发查询参数和请求体数据
3. 会伪造必要的请求头以避免跨域问题
4. 建议在生产环境中使用HTTPS