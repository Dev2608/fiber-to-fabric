module.exports = function (sequelize, DataTypes) {
    var beam_sale_bill = sequelize.define(
        "beam_sale_bill",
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
            deletedAt : {
                type : DataTypes.DATE,
                allowNull : true
              },
            E_way_bill_no: {
                type: DataTypes.STRING,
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
            beam_sale_id: {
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
                allowNull: true,
                type: DataTypes.DECIMAL(10, 2),
              },
              rate : {
                allowNull: true,
                type: DataTypes.DECIMAL(10, 2),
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
              interest_amount : {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
              },
              interest_paid_date : {
                type: DataTypes.DATE,
                allowNull: true
              }
        },
        {
            tableName: "beam_sale_bill",
            freezeTableName: true,
        paranoid: true,
        }
    );

    beam_sale_bill.associate = function (models) {
        beam_sale_bill.belongsTo(models.companies, {
            foreignKey: "company_id",
        })

        beam_sale_bill.belongsTo(models.beam_sale, {
            foreignKey: "beam_sale_id",
        })

        beam_sale_bill.belongsTo(models.users, {
            foreignKey: "created_by",
        })
    }

    return beam_sale_bill;
};
