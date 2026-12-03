const fp = require('fastify-plugin');

/** 过滤可能误传入的密钥值字段，确保明文不进审计库 */
const sanitizeDetails = details => {
  if (!details || typeof details !== 'object') {
    return null;
  }
  const blocked = /secretvalue|clientsecret|password|token$|accesstoken/i;
  return Object.fromEntries(Object.entries(details).filter(([key]) => !blocked.test(key)));
};

module.exports = fp(async (fastify, options) => {
  const { models } = fastify[options.name];

  const record = async ({ tenantId = null, action, appName = null, env = null, key = null, actor = null, details = null, ip = null } = {}) => {
    if (!action) {
      return null;
    }
    const row = await models.envAuditLog.create({
      tenantId,
      action,
      appName,
      env,
      key,
      actor,
      details: sanitizeDetails(details),
      ip
    });
    return {
      id: String(row.id),
      action: row.action,
      appName: row.appName,
      env: row.env,
      key: row.key,
      actor: row.actor,
      createdAt: row.createdAt
    };
  };

  const query = async ({ appName, env, action, actor, startDate, endDate, currentPage = 1, perPage = 50 } = {}) => {
    const where = {};
    if (appName) where.appName = appName;
    if (env) where.env = env;
    if (action) where.action = action;
    if (actor) where.actor = actor;
    if (startDate || endDate) {
      const { Op } = fastify.sequelize.Sequelize;
      where.createdAt = {};
      if (startDate) where.createdAt[Op.gte] = new Date(startDate);
      if (endDate) where.createdAt[Op.lte] = new Date(endDate);
    }
    const { count, rows } = await models.envAuditLog.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: perPage,
      offset: (currentPage - 1) * perPage
    });
    return {
      pageData: rows.map(row => ({
        id: String(row.id),
        tenantId: row.tenantId,
        action: row.action,
        appName: row.appName,
        env: row.env,
        key: row.key,
        actor: row.actor,
        details: row.details,
        ip: row.ip,
        createdAt: row.createdAt
      })),
      totalCount: count,
      currentPage,
      perPage
    };
  };

  Object.assign(fastify[options.name].services, { audit: { record, query, sanitizeDetails } });
});
