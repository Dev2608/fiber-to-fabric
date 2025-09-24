// Define the model for job_beam_receive_details table
module.exports = (sequelize, DataTypes) => {
    const job_beam_receive_details = sequelize.define('job_beam_receive_details', {
      id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true
      },
      beam_no: {
        type: DataTypes.STRING,
        allowNull: true
      },
      job_beam_receive_id: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      supplier_beam_no: {
        type: DataTypes.STRING,
        allowNull: true
      },
      tars: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      pano: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      taka: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      meter: {
        type: DataTypes.INTEGER,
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
      able_to_modify : {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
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
      last_beam_no : {
        type: DataTypes.STRING,
        allowNull: true
      },
      is_beam_stock_added : {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      deletedAt : {
        type : DataTypes.DATE,
        allowNull : true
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
        tableName: "job_beam_receive_details",
        freezeTableName: true,
        paranoid: true,
      });
  
    // Define associations or other methods here if needed
    job_beam_receive_details.associate = function(models) {
      job_beam_receive_details.belongsTo(models.job_beam_receive, {
        foreignKey: 'job_beam_receive_id'
      })
    }
  
    return job_beam_receive_details;
  };
  