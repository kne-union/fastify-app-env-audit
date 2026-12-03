module.exports = ({ DataTypes }) => {
  return {
    name: 'envAuditLog',
    model: {
      tenantId: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: '租户 id'
      },
      action: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: '动作：secret:set / env:resolve / identity:auth 等'
      },
      appName: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: '应用 name'
      },
      env: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: '环境 slug'
      },
      key: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: '密钥名（值永不记录）'
      },
      actor: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: '操作人'
      },
      details: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: '附加信息（不含密钥明文）'
      },
      ip: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: '来源 IP'
      }
    },
    options: {
      comment: '环境变量审计日志（append-only，不记录密钥值）',
      indexes: [
        { fields: ['app_name', 'env'] },
        { fields: ['action'] },
        { fields: ['created_at'] }
      ]
    }
  };
};
