module.exports = function (sequelize, DataTypes) {
    const job_rework_bill = sequelize.define(
        "job_rework_bill",
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            invoice_no: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            supplier_invoice_no: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            job_rework_challan_id: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            bill_date: {
                type: DataTypes.DATE,
                allowNull: true,
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
            created_by: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            company_id: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            rate: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            claim: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            discount_value: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            discount_amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            SGST_value: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            SGST_amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            CGST_value: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            CGST_amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            IGST_value: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            IGST_amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            TCS_value: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            TCS_amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            round_off_amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            due_date: {
                type: DataTypes.DATE,
                allowNull: true,
            },
            net_amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            updatedAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
            deletedAt: {
                type: DataTypes.DATE,
                allowNull: true,
            },
            is_paid : {
                type: DataTypes.BOOLEAN,
                allowNull: true,
                defaultValue: false
            },
            is_partial_payment : {
                type: DataTypes.BOOLEAN,
                allowNull: true,
                defaultValue: false
            },
            paid_amount : {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true
            }
        },
        {
            tableName: "job_rework_bill",
            freezeTableName: true,
            paranoid: true,
        }
    );

    job_rework_bill.associate = function (models) {
        job_rework_bill.belongsTo(models.job_rework_challan, {
            foreignKey: "job_rework_challan_id",
        });

        job_rework_bill.belongsTo(models.companies, {
            foreignKey: "company_id",
        });

        job_rework_bill.belongsTo(models.users, {
            foreignKey: "created_by",
        });
    };

    return job_rework_bill;
};
