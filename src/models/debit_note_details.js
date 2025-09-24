module.exports = (sequelize, DataTypes) => {
    const debit_note_details = sequelize.define('debit_note_details', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
          },
          debit_note_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          bill_id: {
            type: DataTypes.INTEGER,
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
          quality_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          yarn_company_id : {
            type: DataTypes.INTEGER,
            allowNull: true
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
      tableName: 'debit_note_details',
      paranoid: true, 
      timestamps: true 
    });
  
    // Associations can be defined here
    debit_note_details.associate = function(models) {
       debit_note_details.belongsTo(models.debit_notes, {
         foreignKey: 'debit_note_id'
       })

       debit_note_details.belongsTo(models.inhouse_quality, {
        foreignKey: 'quality_id',
      })

      debit_note_details.belongsTo(models.yarn_stock_company, {
        foreignKey: 'yarn_company_id',
      })
    };
  
    return debit_note_details;
  };
  