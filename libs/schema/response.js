/** 响应 schema 仅用于 OpenAPI 文档：字段可空、对象允许额外字段，避免序列化改变实际输出 */

const str = description => ({ type: 'string', nullable: true, description });
const num = description => ({ type: 'number', nullable: true, description });
const bool = description => ({ type: 'boolean', nullable: true, description });
const any = description => ({ description });
const obj = (description, properties) => ({
  type: 'object',
  nullable: true,
  additionalProperties: true,
  description,
  properties: properties || {}
});
const success = (description, schema) => ({
  200: Object.assign({}, schema || { type: 'object', additionalProperties: true }, { description })
});
const empty = description => success(description || '操作成功，返回空对象');

const auditLog = obj('审计日志', {
  id: any('日志 ID'),
  tenantId: any('租户 ID'),
  action: str('动作：identity:create / secret:set / env:resolve 等'),
  appName: str('应用名称'),
  env: str('环境 slug'),
  key: str('密钥名（不记录密钥值）'),
  actor: str('操作人'),
  details: obj('附加信息，密钥值字段会被剔除'),
  ip: str('来源 IP'),
  createdAt: any('发生时间')
});

const auditPage = obj('审计日志分页结果', {
  pageData: { type: 'array', description: '当前页日志', items: auditLog },
  totalCount: num('符合条件的总数'),
  currentPage: num('当前页码'),
  perPage: num('每页条数')
});

module.exports = { str, num, bool, any, obj, success, empty, auditLog, auditPage };
