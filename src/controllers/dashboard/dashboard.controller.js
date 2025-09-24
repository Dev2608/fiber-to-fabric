const { ApiResponse } = require("../../utils/apiResponse");
const catchAsync = require("../../utils/catchAsync");
const models = require("../../models");
const { createDateRange } = require("../../utils/fromAndToParser");
const { Op, fn, col, where } = require("sequelize");
const { INHOUSE_PRODUCTION_STATUS } = require("../../constants/vars");
const {validateParty} = require("../../../src/services/userMaster/party.service")

const getMonthProductionMeters = catchAsync(async (req, res) => {
    const result = await models.sequelize.query(`(
    WITH RECURSIVE months AS (
    SELECT '2023-03-01' AS production_date
    UNION ALL
    SELECT DATE_ADD(production_date, INTERVAL 1 MONTH)
    FROM months
    WHERE production_date < '2025-03-01'
    )
        SELECT 
            DATE_FORMAT(m.production_date, '%Y-%m') AS productionMonth,
            IFNULL(SUM(ip.meter), 0) AS totalMeter
        FROM 
            months m
        LEFT JOIN 
            inhouse_production ip 
            ON DATE_FORMAT(ip.production_date, '%Y-%m') = DATE_FORMAT(m.production_date, '%Y-%m')
            AND ip.company_id = ${req.query.company_id} AND ip.deletedAt IS NULL
        GROUP BY 
            productionMonth
        ORDER BY 
    productionMonth)`, {
        type: models.sequelize.QueryTypes.SELECT
    })
    res.status(200).json(new ApiResponse(200, result, "Data fetched successfully"));
})

const getDayProductionMeters =  catchAsync(async (req, res) => {
    console.log(req.query.month)
    const result = await models.sequelize.query(`(
        SELECT 
    SUM(ip.meter) AS totalMeter, 
    DATE_FORMAT(ip.production_date, '%Y-%m-%d') AS productionDate,
    DAYNAME(ip.production_date) AS dayOfWeek
FROM 
    inhouse_production ip 
WHERE 
    ip.company_id = ${req.query.company_id} AND DATE_FORMAT(ip.production_date, '%Y-%m') = '${req.query.month}' AND ip.deletedAt IS NULL
GROUP BY 
    productionDate, dayOfWeek
ORDER BY 
    productionDate
    )`, {
        type: models.sequelize.QueryTypes.SELECT
    })
    res.status(200).json(new ApiResponse(200, result, "Data fetched successfully"));
})

const getSalesStockReport = catchAsync(async (req, res) => {
    let company_id = req.query.company_id
    let {start_date, end_date} = req.query ; 
    
    // Sale bill count information ==================================
    const total_generated_sale_bill = await models.sale_bills.count({
        where: {
            ...req.condition, 
            company_id: company_id
        }
    })

    // Sale challan 

    // Job gray sale bill count related information ==================
    const gray_sale_bills = await models.job_gray_sale_bill.count({
        where : {
            ...req.condition, 
            company_id: company_id
        } 
    })

    // Total sale pending bill count ================================
    const penidng_bills = await models.sale_challans.count({
        where : {...req.condition, bill_status : 'pending'}
    })

    let total_bills = total_generated_sale_bill + gray_sale_bills
    let total_pending_bills = penidng_bills
    let sale_bills = total_generated_sale_bill 

    // todo wrote 6 query to get above data

    // Total inhouse sale taka related information -----------------------
    const sold_taka = await models.inhouse_production.findAll({
        where : {
            ...req.condition,
            company_id: company_id,
            [Op.or] : [{
                is_stock : false
            }, {
                status : INHOUSE_PRODUCTION_STATUS.SOLD
            }]
        }
    })

    const opening_production = await models.opening_production.findAll({
        where : {
            ...req.condition, 
            company_id: company_id
        }
    })


    const total_sold_meter = sold_taka.reduce((total, item) => total + Number(item.meter), 0) + opening_production.reduce((total, item) => total + Number(item.meter), 0)
    let total_sold_taka = 0 ; 
    total_sold_taka += sold_taka?.length ; 
    total_sold_taka += opening_production?.length ; 

    // Inhouse production meter and taka information 
    const result = await models.inhouse_production.findOne({
        where: {
            ...req.condition, 
            company_id: company_id, 
            is_stock: true
        },
        attributes: [
            [fn('SUM', col('meter')), 'total_meter'], // Sum of the "meter" column
            [fn('COUNT', col('id')), 'total_taka'] // Count of records (use your primary key column)
        ],
        raw: true, // Ensures the result is a plain object
    });

    const openingStock = await models.opening_production_stocks.findAll({
        where : {
            ...req.condition, 
            company_id: company_id
        }
    })
    const opening_stock = openingStock.reduce((total, item) => total + Number(item.total_meter), 0)
    const opening_taka = openingStock.reduce((total, item) => total + Number(item.total_taka), 0)

    let total_production_meter = result.total_meter + Number(opening_stock)
    let total_production_taka = result.total_taka + Number(opening_taka)


    // Purchase sale taka infomration =============================================================
    const sale_purchase_taka = await models.sequelize.query(`
            select COALESCE(sum(meter), 0) as total_meter, COALESCE(count(*), 0) as total_taka 
            from purchase_challan_detail
            where company_id = ${company_id} and deletedAt is null 
            and sale_challan_id is not null 
            and createdAt BETWEEN '${start_date}' AND '${end_date}'
        `, {
            type: models.sequelize.QueryTypes.SELECT,
            raw: true,
        })

    // Purchase in stock taka information =======================================================
    const stock_purchase_taka = await models.sequelize.query(`
            SELECT COALESCE(sum(meter), 0) as total_meter, COALESCE(count(*), 0) as total_taka 
            from purchase_challan_detail
            where company_id = ${company_id} and deletedAt is null 
            and createdAt BETWEEN '${start_date}' AND '${end_date}'
        `, {
            type: models.sequelize.QueryTypes.SELECT,
            raw: true,
        })

    // Job sale taka related information ========================================================
    const sale_job_taka = await models.sequelize.query(`
        SELECT COALESCE(SUM(meter), 0) as total_meter, COALESCE(COUNT(*), 0) as total_taka 
        FROM job_challan_detail
        WHERE company_id = ${company_id} AND deletedAt is null 
        AND sale_challan_id is not null 
        AND createdAt BETWEEN '${start_date}' AND '${end_date}'
    `, {
        type: models.sequelize.QueryTypes.SELECT,
        raw: true,
    });

    const stock_job_taka = await models.sequelize.query(`
            SELECT COALESCE(SUM(meter), 0) as total_meter, COALESCE(COUNT(*), 0) as total_taka 
            FROM job_challan_detail
            WHERE company_id = ${company_id} AND deletedAt is null 
            AND createdAt BETWEEN '${start_date}' AND '${end_date}'
        `, {
            type: models.sequelize.QueryTypes.SELECT,
            raw: true,
        })
    res.status(200).json(new ApiResponse(200, {
        total_bills,
        total_pending_bills,
        sale_bills,
        total_sold_meter,
        total_production_meter,
        purchase_taka: sale_purchase_taka[0],
        stock_purchase_taka: stock_purchase_taka[0],
        job_taka: sale_job_taka[0],
        stock_job_taka: stock_job_taka[0], 
        opening_stock_meter: opening_stock,
        opening_stock_taka: opening_taka, 
        total_sold_taka: total_sold_taka, 
        production_taka : {
            total_meter : total_production_meter,
            total_taka : total_production_taka
        }
    }, "Data fetched successfully"));
})

const getCompanyMeters = catchAsync(async (req, res) => {
    
    const yarn_purchase_orders = await models.sequelize.query(`
        (SELECT 
        SUM(pending_quantity) AS total_pending_quality,
        COUNT(*) AS total_orders
    FROM 
         yarn_orders
    WHERE 
        company_id = ${req.query.company_id} 
        AND status = 'PENDING' AND deletedAt IS NULL)
    `, {
        type: models.sequelize.QueryTypes.SELECT
        })

    // const trading_meter = await models.sequelize.query(`

    // `, {
    //     type: models.sequelize.QueryTypes.SELECT
    // })

    // const job_meter = await models.sequelize.query(`

    // `, {
    //     type: models.sequelize.QueryTypes.SELECT
    // })
    
    res.status(200).json(new ApiResponse(200, {
        yarn_purchase_orders,
        // trading_meter,
        // job_meter
    }, "Data fetched successfully"));
})

const getCompanyUsers = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    let {from , to} = req.query
    
    const party = await models.sequelize.query(`
        (SELECT 
            COUNT(*) AS total_users
        FROM 
            users
        WHERE 
            company_id = ${company_id} AND role_id = 4 AND is_active = 1 AND deletedAt IS NULL) 
    `, {
        type: models.sequelize.QueryTypes.SELECT
        })

        total_party = party.reduce((total, item) => total + item.total_users, 0)

    const supplier = await models.sequelize.query(`
        (SELECT 
            COUNT(*) AS total_users
        FROM 
            users
        WHERE 
            company_id = ${company_id} AND role_id = 5 AND deletedAt IS NULL) 
        `, 
        {
            type: models.sequelize.QueryTypes.SELECT
        }
    )
    
    
    total_supplier = supplier.reduce((total, item) => total + item?.total_users, 0 ) ; 

    let party_list = [] ; 
    let total_stop_parties = 0 ;
    const party_info = await models.users.findAll({
        where: {
            company_id: company_id
        }, 
        include: [
            {
                model: models.parties,
                required: true
            },
        ]
    })

    for(let party of party_info){
        let party_id = party.id ; 
        let party_information = await validateParty(party_id)
        let party_credit_limit = party?.party?.credit_limit; 
        let party_remaing_amount = +party_information?.sale_amount - +party_information?.receive_amount ; 
        let can_we_sale_to_party = false;  
        if (+party_credit_limit > party_remaing_amount){
            can_we_sale_to_party = true ; 
        } else {
            can_we_sale_to_party = false ; 
            total_stop_parties += 1 ; 
        }

        party_list.push({
            ...party.get({ plain: true }), 
            sale_amount: party_information?.sale_amount, 
            receive_amount: party_information?.receive_amount, 
            can_we_sale_to_party
        })
    }
    
    

    const broker = await models.sequelize.query(`
        (SELECT
            COUNT(*) AS total_brokers
        FROM
            users
        WHERE
            company_id = ${company_id} AND role_id = 3 AND is_active = 1 AND deletedAt IS NULL)
    `, {
        type: models.sequelize.QueryTypes.SELECT
        })

        total_broker = broker.reduce((total, item) => total + item.total_brokers, 0)

        const employee = await models.sequelize.query(`
        (SELECT 
            salary_type,
            COUNT(*) AS employee_count
        FROM 
            employers
        WHERE 
            company_id = ${company_id} AND deletedAt IS NULL
        GROUP BY 
            salary_type)`, {
        type: models.sequelize.QueryTypes.SELECT
        })

        const total_employee = employee.reduce((total, item) => total + item.employee_count, 0)
        let employe_report = []
        for(let item of employee){
            const user_attendances_absent = await models.user_attendances.findAll({
                where : {
                    createdAt : createDateRange(from, to),
                    company_id : req.query.company_id,
                    present : false,
                    present_count : 0
                },
                include : [{
                    model : models.employers,
                    where : {
                        salary_type : item.salary_type
                    } 
                }]
            })

            const user_attendances_present = await models.user_attendances.findAll({
                where : {
                    createdAt : createDateRange(from, to),
                    company_id : req.query.company_id,
                    present : true,
                },
                include : [{
                    model : models.employers,
                    where : {
                        salary_type : item.salary_type
                    } 
                }]
            })

            item.absent_user = user_attendances_absent.length 
            item.present_user = user_attendances_present.length

            employe_report.push(item)
        }

    res.status(200).json(new ApiResponse(200, {
        total_party, 
        total_broker,
        total_supplier,
        total_stop_parties: total_stop_parties,
        party_list: party_list,
        employee : employe_report,total_employee}, "Data fetched successfully"));
})

const getCompanyBanks = catchAsync(async (req, res) => {    
    const company_id = req.query.company_id 

    const cashbook = await models.sequelize.query(`(
        SELECT ca.balance, c.company_name, c.id
        FROM cashbook_audit ca
        JOIN companies c ON ca.company_id = c.id
        WHERE ca.deletedAt IS NULL 
        AND c.user_id = (
            SELECT user_id FROM companies WHERE id = ${company_id}
        )
        ORDER BY ca.id DESC 
        LIMIT 1)`,{
        type: models.sequelize.QueryTypes.SELECT
    })
    
    const banks = await models.sequelize.query(`
            SELECT cbd.bank_name, cbd.balance, c.company_name FROM company_bank_details cbd
            JOIN companies c ON cbd.company_id=c.id
            WHERE cbd.deletedAt IS NULL AND c.deletedAt IS NULL AND c.user_id = (SELECT user_id FROM companies c WHERE id=${company_id}) ;
    `, {
        type: models.sequelize.QueryTypes.SELECT
    })

    // todo here send cashbook balance from cashbook last audit 
    

    res.status(200).json(new ApiResponse(200, {banks, cashbook}, "Data fetched successfully"));
})

const getPayableOutstanding = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    
    const result = await models.sequelize.query(`SELECT 
    SUM(b.amount) AS total_amount, 
    SUM(b.net_amount) AS total_net_amount,
    "purchase_taka_bills" AS model
        FROM 
            purchase_taka_bills b 
        WHERE 
            b.company_id = ${company_id} AND b.deletedAt IS NULL

        UNION ALL

        SELECT 
            SUM(b.amount) AS total_amount, 
            SUM(b.net_amount) AS total_net_amount,
            "job_taka_bills" AS model
        FROM 
            job_taka_bills b 
        WHERE 
            b.company_id = ${company_id} AND b.deletedAt IS NULL

        UNION ALL

        SELECT 
            SUM(b.amount) AS total_amount, 
            SUM(b.net_amount) AS total_net_amount,
            "receive_size_beam_bill" AS model
        FROM 
            receive_size_beam_bill b 
        WHERE 
            b.company_id = ${company_id} AND b.deletedAt IS NULL

        UNION ALL

        SELECT 
            SUM(b.amount) AS total_amount, 
            SUM(b.net_amount) AS total_net_amount,
            "job_rework_bill" AS model
        FROM 
            job_rework_bill b 
        WHERE 
            b.company_id = ${company_id} AND b.deletedAt IS NULL

        UNION ALL

        SELECT 
            SUM(b.main_total) AS total_amount, 
            SUM(b.grand_total) AS total_net_amount,
            "general_purchase_entries" AS model
        FROM 
            general_purchase_entries b 
        WHERE 
            b.company_id = ${company_id} AND b.deletedAt IS NULL

        UNION ALL

        SELECT 
            SUM(ybd.amount) AS total_amount, 
            SUM(b.net_amount) AS total_net_amount,
            "yarn_bills" AS model
        FROM 
            yarn_bills b
        JOIN (
            SELECT 
                bill_id, 
                SUM(quantity_amount) AS amount
            FROM 
                yarn_bill_detail
            WHERE 
                deletedAt IS NULL
            GROUP BY 
                bill_id
        ) ybd ON b.id = ybd.bill_id
        WHERE 
    b.company_id = ${company_id} AND b.deletedAt IS NULL;
`, {
        type: models.sequelize.QueryTypes.SELECT
    })

    const challan_result = await models.sequelize.query(`
        SELECT 
            COUNT(*) AS number_of_challans, 
            'yarn_receive_challans' AS model 
        FROM 
            yarn_receive_challans 
        WHERE 
            company_id = ${company_id} 
            AND is_bill_created = 0

        UNION ALL

        SELECT 
            COUNT(*) AS number_of_challans, 
            'purchase_taka_challan' AS model 
        FROM 
            purchase_taka_challan ptc 
        WHERE 
            ptc.company_id = ${company_id} 
            AND ptc.bill_status = 'not_received'

        UNION ALL

        SELECT 
            COUNT(*) AS number_of_challans, 
            'job_taka_challan' AS model 
        FROM 
            job_taka_challan ptc 
        WHERE 
            ptc.company_id = ${company_id} 
            AND ptc.bill_status = 'not_received'

        UNION ALL

        SELECT 
            COUNT(*) AS number_of_challans, 
            'job_rework_challan' AS model 
        FROM 
            job_rework_challan jrc 
        WHERE 
            jrc.company_id = ${company_id} 
            AND jrc.bill_status = 'pending';

        `, {
        type: models.sequelize.QueryTypes.SELECT
    })
    res.status(200).json(new ApiResponse(200, {result, challan_result}, "Data fetched successfully"));

})

const getReceivableOutstanding = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    
    const result = await models.sequelize.query(`SELECT 
    SUM(b.amount) AS total_amount, 
    SUM(b.net_amount) AS total_net_amount,
    "sale_bills" AS model
        FROM 
            sale_bills b 
        WHERE 
            b.company_id = ${company_id} AND b.deletedAt IS NULL

        UNION ALL

        SELECT 
            SUM(b.amount) AS total_amount, 
            SUM(b.net_amount) AS total_net_amount,
            "yarn_sale_bills" AS model
        FROM 
            yarn_sale_bills b 
        WHERE 
            b.company_id = ${company_id} AND b.deletedAt IS NULL

        UNION ALL

        SELECT 
            SUM(b.amount) AS total_amount, 
            SUM(b.net_amount) AS total_net_amount,
            "job_gray_sale_bill" AS model
        FROM 
            job_gray_sale_bill b 
        WHERE 
            b.company_id = ${company_id} AND b.deletedAt IS NULL

        UNION ALL

        SELECT 
            SUM(b.amount) AS total_amount, 
            SUM(b.net_amount) AS total_net_amount,
            "beam_sale_bill" AS model
        FROM 
            beam_sale_bill b 
        WHERE 
            b.company_id = ${company_id} AND b.deletedAt IS NULL`, {
        type: models.sequelize.QueryTypes.SELECT
    })

    res.status(200).json(new ApiResponse(200, {result}, "Data fetched successfully"));
})

const getOrderMasterAnalytics = catchAsync(async (req, res) => {
    const company_id = req.query.company_id

    const gray_order = await models.sequelize.query(`
        SELECT go.order_type, SUM(go.pending_meter) AS pending_meters, COUNT(*) AS orders FROM gray_orders go
        WHERE go.company_id=${company_id} AND go.status ='pending' AND go.deletedAt IS NULL
        GROUP BY go.order_type;
    `, {
        type: models.sequelize.QueryTypes.SELECT
    })

    const yarn_order = await models.sequelize.query(`
        SELECT yo.order_type, SUM(yo.pending_quantity) AS pending_quantity, SUM(yo.pending_cartoon) AS pending_cartoon, SUM(yo.pending_kg) AS pending_kg, COUNT(*) AS orders FROM yarn_orders yo
        WHERE yo.status="PENDING" AND yo.company_id=${company_id} AND yo.deletedAt IS NULL 
        GROUP BY yo.order_type;
        `, {
        type: models.sequelize.QueryTypes.SELECT    
    })


    const size_beam_order = await models.sequelize.query(`
        SELECT COUNT(sbo.pending_meter) AS pending_meter, COUNT(*) AS orders FROM size_beam_orders sbo
        WHERE sbo.status="PENDING" AND sbo.company_id=${company_id} AND sbo.deletedAt IS NULL
        ORDER BY sbo.status;
    `, {
        type: models.sequelize.QueryTypes.SELECT
    })


    res.status(200).json(new ApiResponse(200, {gray_order, yarn_order, size_beam_order}, "Data fetched successfully"));
})

const getBeamCardReport = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const {startDate, endDate} = req.query ; 

    const result = await models.sequelize.query(`
        SELECT COUNT(*) AS beams, lb.status FROM loaded_beams lb
        WHERE lb.company_id=${company_id} and deletedAt is null
        AND lb.createdAt BETWEEN '${startDate}' AND '${endDate}'
        GROUP BY lb.status;`, {
        type: models.sequelize.QueryTypes.SELECT
    })

    res.status(200).json(new ApiResponse(200, {result}, "Data fetched successfully"));

})

const challanReport = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const {startDate, endDate} = req.query ;

    const challan_data_count = await models.sequelize.query(`
        SELECT count(*) as challan_count, 'received_size_beam_challan' as model 
        FROM receive_size_beam 
        WHERE company_id = :company_id 
          AND deletedAt IS NULL 
          AND createdAt BETWEEN :startDate AND :endDate 
    
        UNION ALL 
    
        SELECT count(*) as challan_count, 'purchase_taka_challan' as model 
        FROM purchase_taka_challan 
        WHERE company_id = :company_id 
          AND deletedAt IS NULL 
          AND createdAt BETWEEN :startDate AND :endDate 
    
        UNION ALL 
    
        SELECT count(*) as challan_count, 'job_taka_challan' as model 
        FROM job_taka_challan 
        WHERE company_id = :company_id 
          AND deletedAt IS NULL 
          AND createdAt BETWEEN :startDate AND :endDate 
    
        UNION ALL 
    
        SELECT count(*) as challan_count, 'job_rework_challan' as model 
        FROM job_rework_challan 
        WHERE company_id = :company_id 
          AND deletedAt IS NULL 
          AND createdAt BETWEEN :startDate AND :endDate 
    
        UNION ALL 
    
        SELECT count(*) as challan_count, 'yarn_sale_challan' as model 
        FROM yarn_sales 
        WHERE company_id = :company_id 
          AND deletedAt IS NULL 
          AND createdAt BETWEEN :startDate AND :endDate 
    
        UNION ALL 
    
        SELECT count(*) as challan_count, 'beam_sale_challan' as model 
        FROM beam_sale 
        WHERE company_id = :company_id 
          AND deletedAt IS NULL 
          AND createdAt BETWEEN :startDate AND :endDate 
    
        UNION ALL 
    
        SELECT count(*) as challan_count, 'job_work_challan' as model 
        FROM job_works 
        WHERE company_id = :company_id 
          AND deletedAt IS NULL 
          AND createdAt BETWEEN :startDate AND :endDate 
    
        UNION ALL 
    
        SELECT COUNT(*) as challan_count, 'sale_challan' as model 
        FROM sale_challans 
        WHERE company_id = :company_id 
          AND deletedAt IS NULL 
          AND createdAt BETWEEN :startDate AND :endDate 
    `, {
        type: models.sequelize.QueryTypes.SELECT,
        raw: true,
        replacements: { 
            company_id: company_id, 
            startDate: `${startDate} 00:00:00`, 
            endDate: `${endDate} 23:59:59` 
        }
    });

    res.status(200).json(new ApiResponse(200, {
        "challan": challan_data_count
    }, "Dashboard report fetch successfully"));
})


const billReport = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const {startDate, endDate} = req.query ; 

    const bill_data_count = await models.sequelize.query(`
        SELECT count(*) as bill_count, sum(paid_amount) as paid_amount, sum(net_amount) as total_amount, 'received_size_beam_challan' as model from receive_size_beam_bill where company_id = ${company_id} and deletedAt is NULL and createdAt BETWEEN  '${startDate}' AND '${endDate}' 
        UNION ALL 
        SELECT count(*) as bill_count, sum(paid_amount) as paid_amount, sum(after_TDS_amount) as total_amount, 'purchase_taka_challan' as model from purchase_taka_bills where company_id = ${company_id} and deletedAt is NULL and createdAt BETWEEN  '${startDate}' AND '${endDate}'
        UNION ALL 
        SELECT count(*) as bill_count, sum(paid_amount) as paid_amount, sum(after_TDS_amount) as total_amount, 'job_taka_challan' as model from job_taka_bills where company_id = ${company_id} and deletedAt is NULL and createdAt BETWEEN  '${startDate}' AND '${endDate}'
        UNION ALL 
        SELECT count(*) as bill_count, sum(paid_amount) as paid_amount, sum(net_amount) as total_amount, 'job_rework_challan' as model from job_rework_bill where company_id = ${company_id} and deletedAt is NULL and createdAt BETWEEN  '${startDate}' AND '${endDate}'
        UNION ALL 
        SELECT count(*) as bill_count, sum(paid_amount) as paid_amount, sum(net_amount) as total_amount, 'yarn_sale_challan' as model from yarn_sale_bills where company_id = ${company_id} and deletedAt is NULL and createdAt BETWEEN  '${startDate}' AND '${endDate}'
        UNION ALL 
        SELECT count(*) as bill_count, sum(paid_amount) as paid_amount, sum(net_amount) as total_amount, 'beam_sale_challan' as model from beam_sale_bill where company_id = ${company_id} and deletedAt is NULL and createdAt BETWEEN  '${startDate}' AND '${endDate}'
        UNION ALL 
        SELECT count(*) as bill_count, sum(paid_amount) as paid_amount, sum(net_amount) as total_amount, 'job_work_challan' as model from job_work_bills where company_id = ${company_id} and deletedAt is NULL and createdAt BETWEEN  '${startDate}' AND '${endDate}'
        UNION ALL 
        SELECT count(*) as bill_count, sum(paid_amount) as paid_amount, sum(net_amount) as total_amount, 'sale_challan' as model from sale_bills where company_id = ${company_id} and deletedAt is NULL and createdAt BETWEEN  '${startDate}' AND '${endDate}' 
        UNION ALL 
        select count(*) as bill_count, sum(paid_amount) as paid_amount, sum(net_amount) as total_amount, 'job_gray_sale_challan' as model from job_gray_sale_bill where company_id = ${company_id} and deletedAt is NULL and createdAt BETWEEN  '${startDate}' AND '${endDate}' 
    
    `, {
        type: models.sequelize.QueryTypes.SELECT,
        raw: true,
    })

    res.status(200).json(new ApiResponse(200, {
        "bill": bill_data_count
    }, "Dashboard report fetch successfully"));
})


const returnReport = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const {startDate, endDate} = req.query ;
    const return_data_count = await models.sequelize.query(
        `
        SELECT COUNT(*) AS return_count, SUM(net_amount) AS total_amount, 'yarn_receive_return' AS model 
        FROM debit_notes 
        WHERE company_id = ? AND deletedAt IS NULL AND createdAt BETWEEN ? AND ? 
        AND debit_note_type = 'yarn_return'
        
        UNION ALL 
    
        SELECT COUNT(*) AS return_count, SUM(net_amount) AS total_amount, 'recive_size_beam_return' AS model 
        FROM debit_notes 
        WHERE company_id = ? AND deletedAt IS NULL AND createdAt BETWEEN ? AND ? 
        AND debit_note_type = 'recive_size_beam_return'
    
        UNION ALL 
    
        SELECT COUNT(*) AS return_count, SUM(net_amount) AS total_amount, 'purchase_return' AS model 
        FROM debit_notes 
        WHERE company_id = ? AND deletedAt IS NULL AND createdAt BETWEEN ? AND ? 
        AND debit_note_type = 'purchase_return'
    
        UNION ALL 
    
        SELECT COUNT(*) AS return_count, SUM(net_amount) AS total_amount, 'yarn_sale_return' AS model 
        FROM credit_notes cn 
        WHERE company_id = ? AND deletedAt IS NULL AND createdAt BETWEEN ? AND ? 
        AND cn.credit_note_type = 'yarn_sale_return'
    
        UNION ALL 
    
        SELECT COUNT(*) AS return_count, SUM(net_amount) AS total_amount, 'beam_sale_return' AS model 
        FROM credit_notes cn 
        WHERE company_id = ? AND deletedAt IS NULL AND createdAt BETWEEN ? AND ? 
        AND cn.credit_note_type = 'beam_sale_return'
    
        UNION ALL 
    
        SELECT COUNT(*) AS return_count, SUM(net_amount) AS total_amount, 'sale_return' AS model 
        FROM credit_notes cn 
        WHERE company_id = ? AND deletedAt IS NULL AND createdAt BETWEEN ? AND ? 
        AND cn.credit_note_type = 'sale_return'
        `,
        {
            replacements: [
                company_id, startDate, endDate, // yarn_receive_return
                company_id, startDate, endDate, // recive_size_beam_return
                company_id, startDate, endDate, // purchase_return
                company_id, startDate, endDate, // yarn_sale_return
                company_id, startDate, endDate, // beam_sale_return
                company_id, startDate, endDate  // sale_return
            ],
            type: models.sequelize.QueryTypes.SELECT
        }
    );
    

    res.status(200).json(new ApiResponse(200, {
        "return": return_data_count
    }, "Dashboard report fetch successfully"));
}) ; 

const productionTakaReport = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const {startDate, endDate} = req.query ; 

    const production_taka = await models.sequelize.query(`
        SELECT COUNT(*) AS count, sum(meter), status
        FROM inhouse_production
        WHERE company_id = ${company_id}
        AND deletedAt IS NULL
        AND createdAt BETWEEN '${startDate}' AND '${endDate}'
        GROUP BY status
    `)

    res.status(200).json(new ApiResponse(200, {
        "production_taka_info":production_taka
    }, "Dashboard report fetch successfully"));
}) ; 

const dashboardCardReportCount = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const {startDate, endDate} = req.query ; 

    // Yarn related information 
    const yarnData = await models.sequelize.query(`
        SELECT sum(receive_quantity) as total_kg, sum(net_amount) as net_amount FROM yarn_bills where company_id = ${company_id} and deletedAt is null and 
         createdAt BETWEEN '${startDate}' AND '${endDate}'
        `, {
            type: models.sequelize.QueryTypes.SELECT,
            raw: true,
        }) ; 

    // Sale related report information 
    const saleReport = await models.sequelize.query(`
        SELECT sum(total_taka) as total_taka, sum(total_meter) as total_meter, sum(net_amount) as net_amount from sale_bills sb where company_id = ${company_id} and deletedAt is null
        and createdAt BETWEEN '${startDate}' AND '${endDate}'
        `, {
            type: models.sequelize.QueryTypes.SELECT,
            raw: true,
        })

    res.status(200).json(new ApiResponse(200, {
        "yarn": yarnData[0], 
        "sale": saleReport[0]
    }))
})

module.exports = {
    getMonthProductionMeters,
    getDayProductionMeters,
    getSalesStockReport,
    getCompanyMeters,
    getCompanyUsers,
    getCompanyBanks,
    getPayableOutstanding,
    getReceivableOutstanding,
    getOrderMasterAnalytics,
    getBeamCardReport, 
    challanReport, 
    billReport,
    returnReport,
    productionTakaReport, 
    dashboardCardReportCount
}