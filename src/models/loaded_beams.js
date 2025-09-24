module.exports = function (sequelize, DataTypes) {
    var loaded_beams = sequelize.define(
      "loaded_beams",
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: true,
        },
        machine_name: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        beam_type: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        machine_no: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        quality_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        pbn_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        jbn_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        non_pasarela_beam_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        load_date: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        remark: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        read : {
          type : DataTypes.FLOAT,
          allowNull : true
        },
        peak : {
          type : DataTypes.FLOAT,
          allowNull : true
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        updated_by: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        company_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        status : {
          type: DataTypes.STRING,
          allowNull: true
        },
        pasarela_id : {
          type: DataTypes.INTEGER,
          allowNull: true
        },
        primary_warper_id : {
          type: DataTypes.INTEGER,
          allowNull: true
        },
        secondary_warper_id : {
          type: DataTypes.INTEGER,
          allowNull: true
        },
        pending_meter : {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true
        },
        is_secondary : {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false
        },
        shortage : {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true
        },
        is_completed : {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false
        },
        is_job : { 
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false
        },
        secondary_loaded_beam_id : {
          type: DataTypes.INTEGER,
          allowNull: true
        },
        is_beam_stock_added : {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: true
        },
        warper_user_id : {
          type: DataTypes.INTEGER,
          allowNull: true
        },
        pissing_user_id : {
          type: DataTypes.INTEGER,
          allowNull: true
        },
        createdAt: {
          type: DataTypes.DATE,
          allowNull: true,
          defaultValue: DataTypes.NOW,
        },
        deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
        updatedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          defaultValue: DataTypes.NOW,
        },
        is_pissing : {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false
        },
        pasarela_date : {
          type: DataTypes.DATE,
          allowNull: true
        },
        pissing_date : {
          type: DataTypes.DATE,
          allowNull: true
        },
        warping_date : {
          type: DataTypes.DATE,
          allowNull: true
        },
        job_beam_sent_id : {
          type: DataTypes.INTEGER,
          allowNull: true
        }
      },
      {
        tableName: "loaded_beams",
        freezeTableName: true,
        paranoid: true,
      }
    );
   
    loaded_beams.associate = function (models) {
      loaded_beams.belongsTo(models.inhouse_quality, {
        foreignKey: "quality_id",
      });

      loaded_beams.belongsTo(models.job_beam_receive_details, {
        foreignKey: "jbn_id",
      })

      loaded_beams.belongsTo(models.non_pasarela_beam_details, {
        foreignKey : "non_pasarela_beam_id"
      })

      loaded_beams.belongsTo(models.recieve_size_beam_details, {
        foreignKey : "pbn_id"
      })

      loaded_beams.belongsTo(models.users, {
        foreignKey: "created_by",
        as : "createdBy"
      });


      loaded_beams.belongsTo(models.users, {
        foreignKey: "pasarela_id",
        as : "pasarela_user"
      });

      loaded_beams.belongsTo(models.users, {
        foreignKey: "warper_user_id",
        as : "warper_user"
      });

      loaded_beams.belongsTo(models.users, {
        foreignKey: "pissing_user_id",
        as : "pissing_user"
      });

      loaded_beams.belongsTo(models.job_beam_sent, {
        foreignKey: "job_beam_sent_id",
      });
    }
  
    return loaded_beams;
  };
  