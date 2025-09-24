module.exports = function (sequelize, DataTypes) {
    var recieve_size_beam_details = sequelize.define(
      "recieve_size_beam_details",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          ends_or_tars: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          tpm: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          grade: {
            type: DataTypes.STRING,
            allowNull: false
          },
          last_beam_no : {
            type: DataTypes.STRING,
            allowNull: true
          },
          meters: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          pano: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          remark: {
            type: DataTypes.STRING,
            allowNull: true
          },
          receive_size_beam_id : {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          size_beam_order_detail_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          beam_no : {
            type: DataTypes.STRING,
            allowNull: false
          },
          supplier_beam_no : {
            type: DataTypes.STRING,
            allowNull: true
          },
          taka: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          net_weight : {
            type: DataTypes.FLOAT,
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
          is_pasarela : {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
          },
          able_to_modify : {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
          },
          is_beam_stock_added : {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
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
          is_return : {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
          },
          recevice_size_beam_return_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          }
      },
      {
        tableName: "recieve_size_beam_details",
        freezeTableName: true,
        paranoid: true,
      }
    );

    recieve_size_beam_details.associate = function (models) {
        recieve_size_beam_details.belongsTo(models.receive_size_beam, {
            foreignKey: "receive_size_beam_id",
        });
    }
  
    return recieve_size_beam_details;
  };
  