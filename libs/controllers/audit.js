const fp = require('fastify-plugin');
const { success, obj, auditPage } = require('../schema/response');

const str = description => ({ type: 'string', description });

module.exports = fp(async (fastify, options) => {
  const { services } = fastify[options.name];
  const prefix = options.prefix || '/api/v1/env-audit';
  const auth = typeof options.createAuthenticate === 'function' ? options.createAuthenticate() : [];

  fastify.get(
    `${prefix}/logs`,
    {
      onRequest: auth,
      schema: {
        tags: ['应用中心-环境审计'],
        summary: '查询环境变量审计日志（不返回密钥值）',
        description: '日志为 append-only，详情中密钥值字段会被自动剔除；需管理权限',
        query: {
          type: 'object',
          properties: {
            appName: str('应用 name'),
            env: str('环境 slug'),
            action: str('动作，如 secret:set / env:resolve'),
            actor: str('操作人'),
            startDate: str('开始时间，ISO 8601 格式'),
            endDate: str('结束时间，ISO 8601 格式'),
            currentPage: { type: 'integer', description: '页码，从 1 开始' },
            perPage: { type: 'integer', description: '每页条数' }
          }
        },
        response: success('审计日志分页结果', obj('响应', { data: auditPage }))
      }
    },
    async request => ({ data: await services.audit.query(request.query) })
  );
});
