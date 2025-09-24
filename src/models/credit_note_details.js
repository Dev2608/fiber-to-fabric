module.exports = (sequelize, DataTypes) => {
    const credit_note_details = sequelize.define('credit_note_details', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
          },
          credit_note_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          bill_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          bill_no: {
            type: DataTypes.STRING,
            allowNull: true
          },
          model: {
            type: DataTypes.STRING,
            allowNull: true
          },
          rate: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          per: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          invoice_no: {
            type: DataTypes.STRING,
            allowNull: true
          },
          particular_name: {
            type: DataTypes.TEXT,
            allowNull: true
          },
          quantity: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          quality_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          yarn_company_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          job_gray_sale_bill_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          job_work_bill_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          deletedAt: {
            type: DataTypes.DATE,
            allowNull: true
          },
          createdAt: {
            type: DataTypes.DATE,
            allowNull: true
          },
          updatedAt: {
            type: DataTypes.DATE,
            allowNull: true
          }
    }, {
      tableName: 'credit_note_details',
      paranoid: true, 
      timestamps: true 
    });
  
    // Associations can be defined here
    credit_note_details.associate = function(models) {
       credit_note_details.belongsTo(models.credit_notes, {
         foreignKey: 'credit_note_id'
       })

       credit_note_details.belongsTo(models.yarn_stock_company, {
        foreignKey: 'yarn_company_id'
      })

      credit_note_details.belongsTo(models.inhouse_quality, {
        foreignKey: 'quality_id'
      })

      credit_note_details.belongsTo(models.job_gray_sale_bill, {
        foreignKey: 'job_gray_sale_bill_id'
      })

      credit_note_details.belongsTo(models.job_work_bills, {
        foreignKey: 'job_work_bill_id'
      })
    };
  
    return credit_note_details;
  };
  