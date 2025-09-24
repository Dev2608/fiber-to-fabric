module.exports = function (sequelize, DataTypes) {
    var inhouse_production = sequelize.define(
      "inhouse_production",
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        machine_name: {
            type: DataTypes.STRING,
            allowNull: true,
          },
          quality_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          production_date: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW
          },
          last_enter_taka_no: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          taka_no: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          meter: {
            type: DataTypes.FLOAT,
            allowNull: true,
          },
          is_rework_received: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
          },
          weight: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
          },
          machine_no: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          is_folding : {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
          },
          average: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
          },
          beam_no: {
            type: DataTypes.STRING,
            allowNull: true,
          },
          beam_load_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          production_meter: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
          },
          pending_meter: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
          },
          pending_percentage: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: true,
          },
          grade: {
            type: DataTypes.STRING,
            allowNull: true,
          },
          pis: {
            type: DataTypes.FLOAT,
            allowNull: true,
          },
          old_meter : {
            type: DataTypes.FLOAT,
            allowNull: true,
          },
          old_weight : {
            type: DataTypes.FLOAT,
            allowNull: true,
          },
          old_average : {
            type: DataTypes.FLOAT,
            allowNull: true,
          },
          notes : {
            type: DataTypes.TEXT,
            allowNull: true
          },
          generate_qr_code: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
          },
          extra_meter : {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          is_stock : {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: true
          },
          sale_challan_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          last_taka_no : {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          status: {
            type: DataTypes.STRING,
            allowNull: true,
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
        is_tp : {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false
        },
        folding_user_id : {
          type: DataTypes.INTEGER,
          allowNull: true
        }
      },
      {
        tableName: "inhouse_production",
        freezeTableName: true,
        paranoid: true,
      }
    );

    inhouse_production.associate = function (models) {
      inhouse_production.belongsTo(models.loaded_beams, {
        foreignKey: "beam_load_id",
      });

      inhouse_production.belongsTo(models.inhouse_quality, {
        foreignKey: "quality_id",
      });

      inhouse_production.belongsTo(models.users, {
        foreignKey: "created_by",
      })

      inhouse_production.belongsTo(models.sale_challans, {
        foreignKey: "sale_challan_id",
      })
    };
  
    return inhouse_production;
  };
  