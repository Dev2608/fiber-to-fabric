'use strict';

module.exports = (sequelize, DataTypes) => {
  const job_beam_sent = sequelize.define('job_beam_sent', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    company_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    supplier_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    vehicle_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    challan_no: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    machine_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    quality_group: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    beam_type: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    quality_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    delivery_charge: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    power_cost_per_meter: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    total_meter : {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    total_weight : {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    is_delivery : {
      type : DataTypes.BOOLEAN,
      allowNull : false,
      defaultValue : false
    },
    delivery_date : {
      type : DataTypes.DATE,
      allowNull : true
    },
    metadata : {
      type : DataTypes.TEXT,
      allowNull : true
    }
  }, {
    tableName: 'job_beam_sent',
    freezeTableName: true,
    paranoid: true,
  });

  job_beam_sent.associate = function(models) {
    job_beam_sent.hasMany(models.job_beam_sent_detail, { foreignKey: 'job_beam_sent_id' });
    job_beam_sent.hasMany(models.job_beam_sent_warp_deniers, { foreignKey: 'job_beam_sent_id' });
    job_beam_sent.belongsTo(models.supplier, { foreignKey: 'supplier_id', targetKey : 'user_id' });
    job_beam_sent.belongsTo(models.users, { foreignKey: 'vehicle_id', as : 'vehicle' });
    job_beam_sent.belongsTo(models.inhouse_quality, { foreignKey: 'quality_id' });
    job_beam_sent.belongsTo(models.users, { foreignKey: 'created_by' });
    job_beam_sent.belongsTo(models.companies, {foreignKey: "company_id"}) ; 
  };

  return job_beam_sent;
};
