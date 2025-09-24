module.exports = function (sequelize, DataTypes) {
    var sale_bills = sequelize.define(
        "sale_bills",
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            company_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            deletedAt : {
                type : DataTypes.DATE,
                allowNull : true
              },
            created_by: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            order_id : {
                type: DataTypes.INTEGER,  
                allowNull: true
            },
            sale_challan_id: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            party_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            broker_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            invoice_no: {
                type: DataTypes.STRING,
                allowNull: false
            },
            machine_name: {
                type: DataTypes.STRING,
                allowNull: false
            },
            quality_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            total_taka: {
                type: DataTypes.FLOAT,
                allowNull: false
            },
            total_meter: {
                type: DataTypes.FLOAT,
                allowNull: false
            },
            rate: {
                type: DataTypes.FLOAT,
                allowNull: false
            },
            net_amount: {
                type: DataTypes.FLOAT,
                allowNull: false
            },
            due_days: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            hsn_no : {
                type: DataTypes.STRING,
                allowNull: false
            },
            is_paid: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false
            },
            is_gray: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: true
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
              gst_value : {
                allowNull: true,
                type: DataTypes.DECIMAL(10, 2),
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
            e_way_bill_no: {
                type: DataTypes.STRING,
                allowNull: true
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
            tableName: "sale_bills",
            freezeTableName: true,
        paranoid: true,
        }
    );


    sale_bills.associate = function (models) {
        sale_bills.belongsTo(models.users , {
            foreignKey: 'created_by',
            as: 'createdBy'
        })

        sale_bills.belongsTo(models.companies, {
            foreignKey: "company_id",
        })

        sale_bills.belongsTo(models.users, {
            foreignKey: "broker_id",
            as: "broker"
        })

        sale_bills.belongsTo(models.users, {
            foreignKey: "party_id",
            as: "party"
        })

        sale_bills.belongsTo(models.parties, {
            foreignKey: "party_id",
            targetKey: "user_id",
            as : "partie_user"
        })

        sale_bills.belongsTo(models.inhouse_quality, {
            foreignKey: "quality_id",
        })

        sale_bills.belongsTo(models.sale_challans, {
            foreignKey: "sale_challan_id",
        })


        sale_bills.belongsTo(models.gray_orders, {
            foreignKey: "order_id",
        })
        
    }

    return sale_bills;
};
