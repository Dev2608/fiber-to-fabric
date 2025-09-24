'use strict';

module.exports = (sequelize, DataTypes) => {
  const job_rework_challan = sequelize.define('job_rework_challan', {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    company_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: DataTypes.NOW,
    },
    machine_name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    quality_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    option: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    challan_no: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    supplier_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    vehicle_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    total_taka: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    total_meter: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    taka_receive_meter: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: DataTypes.NOW,
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    bill_status : {
        type: DataTypes.ENUM("pending", "confirmed"),
        allowNull: true,
        defaultValue: 'pending'
      },
      is_paid : {
        type: DataTypes.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
  }, {
    tableName: 'job_rework_challan',
    freezeTableName: true,
    paranoid: true,
  });

  job_rework_challan.associate = function(models) {
    job_rework_challan.hasMany(models.job_rework_challan_details, { foreignKey: 'job_rework_challan_id' });
    job_rework_challan.belongsTo(models.supplier, { foreignKey: 'supplier_id', targetKey: 'user_id' });
    job_rework_challan.belongsTo(models.users, { foreignKey: 'vehicle_id', as : 'vehicle' });
    job_rework_challan.belongsTo(models.users, { foreignKey: 'created_by' });
    job_rework_challan.belongsTo(models.inhouse_quality, { foreignKey: 'quality_id' });
    job_rework_challan.hasOne(models.job_rework_bill, { foreignKey: 'job_rework_challan_id' });
    job_rework_challan.belongsTo(models.companies, {foreignKey: "company_id"})
  };

  return job_rework_challan;
};
