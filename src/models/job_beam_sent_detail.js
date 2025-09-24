'use strict';

module.exports = (sequelize, DataTypes) => {
  const job_beam_sent_detail = sequelize.define('job_beam_sent_detail', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    beam_load_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    job_beam_sent_id: {
      type: DataTypes.INTEGER,
      allowNull: false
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
    weight : {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    }
  }, {
    tableName: 'job_beam_sent_detail',
    freezeTableName: true,
    paranoid: true,
  });

  job_beam_sent_detail.associate = function(models) {
    job_beam_sent_detail.belongsTo(models.job_beam_sent, { foreignKey: 'job_beam_sent_id' });
    job_beam_sent_detail.belongsTo(models.loaded_beams, { foreignKey: 'beam_load_id' });
  };

  return job_beam_sent_detail;
};
