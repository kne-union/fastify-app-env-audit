### 项目概述

`@kne/fastify-app-env-audit` 是应用中心环境变量体系的审计插件。密钥的读、写、回滚、身份签发与撤销等操作统一写入 append-only 日志，只记录动作、应用、环境、密钥名与操作人，绝不记录密钥值。

### 核心特性

- **自动采集**：`fastify-app-secrets` 的写操作、身份签发/撤销、env 拉取都会写入审计；无需在业务代码里逐处调用。
- **值字段剔除**：`sanitizeDetails` 自动过滤 `secretValue`、`clientSecret`、`password`、`accessToken` 等字段。
- **后端标识**：密钥相关审计的 `details.backend` 标记来源是 `platform` 还是 `infisical`。
- **分页查询**：按 `appName`、`env`、`action`、`actor`、时间范围筛选。

### 基本用法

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

### 使用场景

1. 追踪谁在何时读取或修改了对子应用可见的密钥。
2. 与 `@kne/fastify-app-env-distribution` 配套，审计机器身份的签发与拉取。
3. 合规留痕：日志 append-only，可按租户与应用检索。
