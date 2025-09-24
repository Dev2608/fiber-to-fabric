module.exports = function (sequelize, DataTypes) {
    var job_work_bills = sequelize.define(
        "job_work_bills",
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
            job_work_id: {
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
              }
        },
        {
            tableName: "job_work_bills",
            freezeTableName: true,
        paranoid: true,
        }
    );

    job_work_bills.associate = function (models) {
        job_work_bills.belongsTo(models.companies, {
            foreignKey: "company_id",
        })

        job_work_bills.belongsTo(models.job_works, {
            foreignKey: "job_work_id",
        })

        job_work_bills.belongsTo(models.users, {
            foreignKey: "created_by",
        })
    }

    return job_work_bills;
};
