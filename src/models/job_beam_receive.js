// Define the model for job_beam_receive table
module.exports = (sequelize, DataTypes) => {
    const job_beam_receive = sequelize.define('job_beam_receive', {
      id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true
      },
      machine_name: {
        type: DataTypes.STRING,
        allowNull: true
      },
      deletedAt : {
        type : DataTypes.DATE,
        allowNull : true
      },
      quality_id: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      supplier_id: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      company_id: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      challan_no: {
        type: DataTypes.STRING,
        allowNull: true
      },
      challan_beam_type: {
        type: DataTypes.ENUM('pasarela (primary)', 'non pasarela (primary)', 'non pasarela (secondary)'),
        allowNull: true,
        defaultValue: 'pasarela (primary)'
      },
      receive_date: {
        type: DataTypes.DATE,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: DataTypes.DATE
      },
      updatedAt: {
        allowNull: false,
        type: DataTypes.DATE
      }
    }, {
        tableName: "job_beam_receive",
        freezeTableName: true,
        paranoid: true,
      });
     
      job_beam_receive.associate = function (models) {
        job_beam_receive.hasMany(models.job_beam_receive_details, {
          foreignKey: 'job_beam_receive_id'
        })

        job_beam_receive.belongsTo(models.companies, {
          foreignKey: 'company_id'
        })

        job_beam_receive.belongsTo(models.users, {
          foreignKey: 'created_by'
        })

        job_beam_receive.belongsTo(models.users, {
          foreignKey: 'supplier_id',
          as : 'supplier'
        })

        job_beam_receive.belongsTo(models.inhouse_quality, {
          foreignKey: 'quality_id'
        })
      }
  
    return job_beam_receive;
  };
  