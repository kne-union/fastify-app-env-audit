### 配置项

| 属性名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| `name` | string | 否 | `'appEnvAudit'` | 命名空间，挂载为 `fastify[name]` |
| `prefix` | string | 否 | `'/api/v1/env-audit'` | 路由前缀 |
| `dbTableNamePrefix` | string | 否 | `'t_app_env_audit_'` | 审计表名前缀 |
| `createAuthenticate` | function | 否 | `() => []` | 查询路由的 `onRequest` 钩子数组 |

### 插件接口

`fastify.appEnvAudit.services.audit`：

| 方法 | 说明 |
|------|------|
| `record(entry)` | 写入一条审计，返回 `{ id, action, appName, env, key, actor, createdAt }` |
| `query(filter)` | 分页查询，返回 `{ pageData, totalCount, currentPage, perPage }` |
| `sanitizeDetails(details)` | 过滤可能包含密钥值的字段，返回安全对象 |

`record` 的 `entry` 字段：`tenantId`、`action`、`appName`、`env`、`key`、`actor`、`details`、`ip`；`action` 为空时不写入。

### HTTP 接口

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| `GET` | `{prefix}/logs` | 管理端 | 分页查询审计日志，不返回密钥值 |

#### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| `appName` | string | 应用 name |
| `env` | string | 环境 slug |
| `action` | string | 动作，如 `secret:set`、`env:resolve`、`identity:create` |
| `actor` | string | 操作人 |
| `startDate` / `endDate` | string | ISO 8601 时间范围 |
| `currentPage` | integer | 页码，从 1 开始 |
| `perPage` | integer | 每页条数 |

### 数据模型

| 表 | 关键字段 |
|----|----------|
| `envAuditLog` | `tenantId`, `action`, `appName`, `env`, `key`, `actor`, `details`, `ip`, `createdAt` |

日志为 append-only；`details` 中的 `secretValue`、`clientSecret`、`password`、`accessToken` 等字段会被自动剔除。
