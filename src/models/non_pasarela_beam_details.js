module.exports = function (sequelize, DataTypes) {
    var non_pasarela_beam_details = sequelize.define(
      "non_pasarela_beam_details",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: true,
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          non_pasarela_beam_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          beam_no: {
            type: DataTypes.STRING,
            allowNull: true
          },
          ends_or_tars: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          tpm: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          meters: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          pano: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          remark: {
            type: DataTypes.STRING,
            allowNull: true
          },
          taka: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          net_weight: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          is_pasarela: {
            type: DataTypes.BOOLEAN,
            allowNull: true
          },
          secondary_job_beam_no: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          secondary_receive_beam_no: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          beam_status : {
            type: DataTypes.STRING,
            allowNull: true
          },
          last_beam_no : {
            type: DataTypes.STRING,
            allowNull: true
          },
          is_beam_stock_added : {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
          },
          warper_user_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          pasarela_id : {
            type: DataTypes.INTEGER,
            allowNull: true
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
      },
      {
        tableName: "non_pasarela_beam_details",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return non_pasarela_beam_details;
  };
  