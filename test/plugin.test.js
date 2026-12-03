const { expect } = require('chai');
const path = require('node:path');
const os = require('node:os');
const fs = require('fs-extra');
const Fastify = require('fastify');

describe('fastify-app-env-audit plugin', function () {
  this.timeout(30000);
  let fastify;
  let dir;

  beforeEach(async () => {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), 'env-audit-'));
    fastify = Fastify({ logger: false });
    await fastify.register(require('@kne/fastify-sequelize'), {
      db: { dialect: 'sqlite', storage: path.join(dir, 'test.sqlite'), logging: false }
    });
    await fastify.register(require('..'));
    await fastify.sequelize.sync();
    await fastify.ready();
  });

  afterEach(async () => {
    await fastify.close();
    await fs.remove(dir);
  });

  it('record + query：记录操作并可筛选', async () => {
    await fastify.appEnvAudit.services.audit.record({ action: 'secret:set', appName: 'demo', env: 'dev', key: 'DB_PASSWORD', actor: 'alice' });
    await fastify.appEnvAudit.services.audit.record({ action: 'env:resolve', appName: 'demo', env: 'prod', actor: 'ci' });
    const result = await fastify.appEnvAudit.services.audit.query({ appName: 'demo' });
    expect(result.totalCount).to.equal(2);
    expect(result.pageData[0].action).to.equal('env:resolve');
    const filtered = await fastify.appEnvAudit.services.audit.query({ appName: 'demo', env: 'dev' });
    expect(filtered.totalCount).to.equal(1);
  });

  it('details 中的密钥值字段被剔除', async () => {
    const sanitized = fastify.appEnvAudit.services.audit.sanitizeDetails({ clientId: 'st_1', secretValue: 'p@ss', accessToken: 'abc', count: 3 });
    expect(sanitized).to.deep.equal({ clientId: 'st_1', count: 3 });
    await fastify.appEnvAudit.services.audit.record({ action: 'env:resolve', appName: 'demo', details: { secretValue: 'p@ss', count: 1 } });
    const result = await fastify.appEnvAudit.services.audit.query({ appName: 'demo' });
    expect(JSON.stringify(result.pageData)).to.not.include('p@ss');
  });

  it('管理端日志接口可用', async () => {
    await fastify.appEnvAudit.services.audit.record({ action: 'secret:set', appName: 'demo' });
    const res = await fastify.inject({ method: 'GET', url: '/api/v1/env-audit/logs?appName=demo' });
    expect(res.statusCode).to.equal(200);
    expect(res.json().data.totalCount).to.equal(1);
  });
});
