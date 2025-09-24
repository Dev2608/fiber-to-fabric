module.exports = (sequelize, DataTypes) => {
  const opening_balance_audit = sequelize.define('opening_balance_audit', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false
    },
    bank_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    company_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    amount: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    limit : {
      type : DataTypes.FLOAT,
      allowNull : true
    },
    is_add : {
      type : DataTypes.BOOLEAN,
      allowNull : true
    },
    account_type : {
      type : DataTypes.ENUM('cc/od', 'current'),
      allowNull : true,
      defaultValue : 'current'
    },
    current_value : {
      type : DataTypes.FLOAT,
      allowNull : true
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    passbook_audit_id : {
      type : DataTypes.INTEGER,
      allowNull : true
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    tableName: 'opening_balance_audit',
    freezeTableName: true,
    paranoid: true,
  });

  opening_balance_audit.associate = function(models) {

  };

  return opening_balance_audit;
};
