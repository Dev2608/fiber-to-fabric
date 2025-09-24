'use strict';

module.exports = (sequelize, DataTypes) => {
  const job_rework_challan_details = sequelize.define('job_rework_challan_details', {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    job_rework_challan_id: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },
    index: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    is_rework_received : {
      type : DataTypes.BOOLEAN,
      allowNull : true,
      defaultValue : false
    },
    receive_rework_taka_id : {
      type : DataTypes.INTEGER,
      allowNull : true
    },
    taka_no: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    meter: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    received_meter: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    received_weight: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    short: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: DataTypes.NOW,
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
  }, {
    tableName: 'job_rework_challan_details',
    freezeTableName: true,
    paranoid: true,
  });

  job_rework_challan_details.associate = function(models) {
    job_rework_challan_details.belongsTo(models.job_rework_challan, { foreignKey: 'job_rework_challan_id' });
    // Add other associations if needed
  };

  return job_rework_challan_details;
};
