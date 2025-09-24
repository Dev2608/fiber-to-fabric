module.exports = function (sequelize, DataTypes) {
    var job_yarn_sent = sequelize.define(
      "job_yarn_sent",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          sent_date: {
            type: DataTypes.DATE,
            allowNull: false
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          quality_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          supplier_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          challan_no: {
            type: DataTypes.STRING,
            allowNull: false
          },
          vehicle_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          delivery_charge: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          power_cost: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          created_by: {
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
      },
      {
        tableName: "job_yarn_sent",
        freezeTableName: true,
        paranoid: true,
      }
    );

    job_yarn_sent.associate = function (models) {
        job_yarn_sent.hasMany(models.job_yarn_sent_details, {
          foreignKey: 'job_yarn_sent_id'
        })

        job_yarn_sent.belongsTo(models.companies, {
          foreignKey: 'company_id'
        })

        job_yarn_sent.belongsTo(models.users, {
          foreignKey: 'created_by',
        //   as: 'created_by'
        })

        job_yarn_sent.belongsTo(models.users, {
          foreignKey: 'supplier_id',
          as: 'supplier'
        })

        job_yarn_sent.belongsTo(models.supplier, {
          foreignKey: 'supplier_id',
          targetKey: 'user_id'
        })

        job_yarn_sent.belongsTo(models.inhouse_quality, {
          foreignKey: 'quality_id'
        })

        job_yarn_sent.belongsTo(models.users, {
          foreignKey: 'vehicle_id',
          as: 'vehicle'
        })

    }
  
    return job_yarn_sent;
  };
  