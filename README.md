# POS-Vue 前端

这是 `POS-system` 后端对应的 Vue 前端，用于烟酒百货小店的收银、入库、商品管理、经营统计和 AI 建议。

## 技术栈

- Vue 3
- Vite 5.4.21
- TypeScript 5.8
- Vue Router
- Pinia
- Element Plus
- Axios
- ECharts
- lucide-vue-next

说明：当前电脑 Node 是 `v20.16.0`，新版 Vite 8 要求 Node `20.19+`，所以本项目已固定到兼容当前环境的 Vite 5。

## 后端地址

开发环境变量在 `.env.development`：

```text
VITE_API_BASE_URL=http://localhost:32679/api
```

后端需要先启动：

```text
http://localhost:32679
```

后端接口当前不需要鉴权。

## 安装和运行

```bash
npm install
npm run dev
```

默认访问：

```text
http://localhost:32680
```

部署后使用 hash 路由，不需要配置宝塔伪静态，页面地址类似：

```text
http://你的服务器IP/#/checkout
```

构建：

```bash
npm run build
```

我已执行过构建，结果通过。

## 页面

- `/checkout`：收银台，扫码加入购物车，支持改实际售价和结账
- `/stock-in`：扫码入库，支持单件入库和批量入库
- `/products`：商品管理，支持搜索、筛选、新增、编辑
- `/dashboard`：经营统计，包含销售趋势、热销商品、分类销售、低库存
- `/ai`：AI 经营建议，可传 DeepSeek Key，也可使用后端本地建议

## 目录结构

```text
src
├── api        Axios 实例和接口封装
├── router     路由
├── stores     Pinia 状态
├── styles     全局样式
├── types      后端 DTO 对应 TS 类型
├── utils      格式化工具
└── views      页面
```

## 使用注意

- 扫描枪一般等价于键盘输入条码后回车。
- 收银台和入库页的条码输入框都支持手动输入测试。
- 如果顶部显示“后端未连接”，先确认 Spring Boot 后端是否启动，以及 `GET /api/health` 是否正常。
