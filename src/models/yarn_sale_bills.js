module.exports = function (sequelize, DataTypes) {
    var yarn_sale_bills = sequelize.define(
        "yarn_sale_bills",
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            is_paid: {
                type: DataTypes.BOOLEAN,
                allowNull: true,
                defaultValue: false
            },
            E_way_bill_no: {
                type: DataTypes.STRING,
                allowNull: true
            },
            company_id: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            invoice_no: {
                type: DataTypes.STRING,
                allowNull: true
            },
            bill_date: {
                type: DataTypes.DATE,
                allowNull: true,
                defaultValue: DataTypes.NOW
            },
            due_date: {
                type: DataTypes.DATE,
                allowNull: true
            },
            yarn_sale_id: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            discount_value: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            discount_amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            SGST_value: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            SGST_amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            CGST_value: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            CGST_amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            IGST_value: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            IGST_amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            round_off_amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            net_amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            net_rate : {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            amount : {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            rate : {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            created_by: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
            deletedAt : {
                type : DataTypes.DATE,
                allowNull : true
              },
            updatedAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
            is_partial_payment : {
                type: DataTypes.BOOLEAN,
                allowNull: true
              },
              paid_amount : {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
              },
              interest_amount : {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
              },
              interest_paid_date : {
                type: DataTypes.DATE,
                allowNull: true
              }, 
              is_manually: { 
                type: DataTypes.STRING, 
                allowNull: true
              },
        },
        {
            tableName: "yarn_sale_bills",
            freezeTableName: true,
        paranoid: true,
        }
    );

    yarn_sale_bills.associate = function (models) {
        yarn_sale_bills.belongsTo(models.companies, {
            foreignKey: "company_id",
        })

        yarn_sale_bills.belongsTo(models.yarn_sales, {
            foreignKey: "yarn_sale_id",
        })

        yarn_sale_bills.belongsTo(models.users, {
            foreignKey: "created_by",
        })
    }

    return yarn_sale_bills;
};
