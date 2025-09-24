'use strict';

module.exports = (sequelize, DataTypes) => {
    const job_production_report = sequelize.define('job_production_report', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
        },
        supplier_name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        quality_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        total_running_machine: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        production_number: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        company_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        created_by: {
            type: DataTypes.INTEGER,
            allowNull: false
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
        deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
        }
    }, {
        tableName: 'job_production_report',
        freezeTableName: true,
        paranoid: true,
    });

    job_production_report.associate = function (models) {
        job_production_report.belongsTo(models.users, {
            foreignKey: 'created_by',
        })
        
        job_production_report.belongsTo(models.companies, {
            foreignKey: 'company_id',
        })

        job_production_report.belongsTo(models.inhouse_quality, {
            foreignKey: 'quality_id',
        })

    };

    return job_production_report;
};
