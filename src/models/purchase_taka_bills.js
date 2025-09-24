module.exports = function (sequelize, DataTypes) {
    var purchase_taka_bills = sequelize.define(
        "purchase_taka_bills",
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
            gray_order_id: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            company_id: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            deletedAt : {
                type : DataTypes.DATE,
                allowNull : true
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
            taka_challan_id: {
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
            TDS_value: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            after_TDS_amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            TCS_value: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            TCS_amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            },
            rate : {
               type: DataTypes.DECIMAL(10, 2),  
               allowNull: true 
            },
            amount : {
                type: DataTypes.DECIMAL(10, 2),  
                allowNull: true 
            },
            is_partial_payment : {
                type: DataTypes.BOOLEAN,
                allowNull: true,
                defaultValue: false
            },
            paid_amount : {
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
            updatedAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
            is_manually: { 
                type: DataTypes.STRING, 
                allowNull: true
            }, 
        },
        {
            tableName: "purchase_taka_bills",
            freezeTableName: true,
        paranoid: true,
        }
    );

    purchase_taka_bills.associate = function (models) {
        purchase_taka_bills.belongsTo(models.purchase_taka_challan, {
            foreignKey: "taka_challan_id",
        })
        purchase_taka_bills.belongsTo(models.companies, {
            foreignKey: "company_id",
        })
        purchase_taka_bills.belongsTo(models.gray_orders, {
            foreignKey: "gray_order_id",
        })
        purchase_taka_bills.belongsTo(models.users, {
            foreignKey: "created_by",
        })

    }

    return purchase_taka_bills;
};
