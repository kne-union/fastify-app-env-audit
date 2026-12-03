# fastify-app-env-audit

### 描述

应用中心环境变量审计插件：append-only 审计日志

### 安装

```shell
npm i --save @kne/fastify-app-env-audit
```

### 概述

#### 项目概述

`@kne/fastify-app-env-audit` 是应用中心环境变量体系的审计插件。密钥的读、写、回滚、身份签发与撤销等操作统一写入 append-only 日志，只记录动作、应用、环境、密钥名与操作人，绝不记录密钥值。

#### 核心特性

- **自动采集**：`fastify-app-secrets` 的写操作、身份签发/撤销、env 拉取都会写入审计；无需在业务代码里逐处调用。
- **值字段剔除**：`sanitizeDetails` 自动过滤 `secretValue`、`clientSecret`、`password`、`accessToken` 等字段。
- **后端标识**：密钥相关审计的 `details.backend` 标记来源是 `platform` 还是 `infisical`。
- **分页查询**：按 `appName`、`env`、`action`、`actor`、时间范围筛选。

#### 基本用法

```javascript
await fastify.register(require('@kne/fastify-sequelize'), sequelizeConfig);
await fastify.register(require('@kne/fastify-app-env-audit'), {
  createAuthenticate: () => fastify.account.authenticate.admin
});
await fastify.register(require('@kne/fastify-app-secrets'), {
  backend: 'infisical',
  infisical: { clientId, clientSecret, projectId }
});

const { pageData, totalCount } =
  await fastify.appEnvAudit.services.audit.query({ appName: 'demo', currentPage: 1, perPage: 20 });
```

#### 使用场景

1. 追踪谁在何时读取或修改了对子应用可见的密钥。
2. 与 `@kne/fastify-app-env-distribution` 配套，审计机器身份的签发与拉取。
3. 合规留痕：日志 append-only，可按租户与应用检索。


### 示例

### API

#### 配置项

| 属性名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| `name` | string | 否 | `'appEnvAudit'` | 命名空间，挂载为 `fastify[name]` |
| `prefix` | string | 否 | `'/api/v1/env-audit'` | 路由前缀 |
| `dbTableNamePrefix` | string | 否 | `'t_app_env_audit_'` | 审计表名前缀 |
| `createAuthenticate` | function | 否 | `() => []` | 查询路由的 `onRequest` 钩子数组 |

#### 插件接口

`fastify.appEnvAudit.services.audit`：

| 方法 | 说明 |
|------|------|
| `record(entry)` | 写入一条审计，返回 `{ id, action, appName, env, key, actor, createdAt }` |
| `query(filter)` | 分页查询，返回 `{ pageData, totalCount, currentPage, perPage }` |
| `sanitizeDetails(details)` | 过滤可能包含密钥值的字段，返回安全对象 |

`record` 的 `entry` 字段：`tenantId`、`action`、`appName`、`env`、`key`、`actor`、`details`、`ip`；`action` 为空时不写入。

#### HTTP 接口

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| `GET` | `{prefix}/logs` | 管理端 | 分页查询审计日志，不返回密钥值 |

##### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| `appName` | string | 应用 name |
| `env` | string | 环境 slug |
| `action` | string | 动作，如 `secret:set`、`env:resolve`、`identity:create` |
| `actor` | string | 操作人 |
| `startDate` / `endDate` | string | ISO 8601 时间范围 |
| `currentPage` | integer | 页码，从 1 开始 |
| `perPage` | integer | 每页条数 |

#### 数据模型

| 表 | 关键字段 |
|----|----------|
| `envAuditLog` | `tenantId`, `action`, `appName`, `env`, `key`, `actor`, `details`, `ip`, `createdAt` |

日志为 append-only；`details` 中的 `secretValue`、`clientSecret`、`password`、`accessToken` 等字段会被自动剔除。
