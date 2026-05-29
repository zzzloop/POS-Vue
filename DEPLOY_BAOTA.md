# POS 宝塔部署说明

## 端口

- 后端 Spring Boot：`32679`
- 前端 Vite 开发/预览：`32680`
- 生产访问：前端静态文件走宝塔网站端口 `80`。
- 后端接口：浏览器会自动请求 `http://当前服务器:32679/api`。

## 前端

本地打包：

```bash
npm install
npm run build
```

把 `POS-Vue/dist` 目录里的文件上传到宝塔网站根目录，例如：

```text
/www/wwwroot/pos
```

前端已使用 hash 路由，不需要在宝塔里配置伪静态。

## 后端

在服务器安装 JDK 21 和 Maven，上传 `POS-system` 后执行：

```bash
mvn -DskipTests package
```

启动：

```bash
java -jar target/POS-system-0.0.1-SNAPSHOT.jar
```

如果要启用 DeepSeek AI 建议，在启动后端前设置环境变量：

```bash
export DEEPSEEK_API_KEY=你的DeepSeekKey
java -jar target/POS-system-0.0.1-SNAPSHOT.jar
```

如果想临时覆盖端口：

```bash
SERVER_PORT=32679 java -jar target/POS-system-0.0.1-SNAPSHOT.jar
```

## 宝塔设置

不需要手动改 Nginx 反向代理。

需要在宝塔安全里放行端口：

```text
32679
```

如果云服务器厂商还有安全组，也要同步放行 `32679`。

部署完成后访问：

```text
http://你的服务器IP/#/checkout
```

健康检查：

```text
http://你的服务器IP:32679/api/health
```
