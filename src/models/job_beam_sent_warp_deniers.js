'use strict';

module.exports = (sequelize, DataTypes) => {
  const job_beam_sent_warp_deniers = sequelize.define('job_beam_sent_warp_deniers', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    inhouse_warp_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    job_beam_sent_id: {
      type: DataTypes.INTEGER,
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
  }, {
    tableName: 'job_beam_sent_warp_deniers',
    freezeTableName: true,
    paranoid: true,
  });

  job_beam_sent_warp_deniers.associate = function(models) {
    job_beam_sent_warp_deniers.belongsTo(models.job_beam_sent, { foreignKey: 'job_beam_sent_id', as: 'jobBeamSent' });
    job_beam_sent_warp_deniers.belongsTo(models.inhouse_waraping_details, { foreignKey: 'inhouse_warp_id' });
  };

  return job_beam_sent_warp_deniers;
};
