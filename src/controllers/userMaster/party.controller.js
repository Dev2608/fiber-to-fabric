const { userService, partyService } = require("../../services")
const catchAsync = require("../../utils/catchAsync")
const models = require("../../models");
const { ApiResponse } = require("../../utils/apiResponse");
const { Op, where } = require("sequelize");
const Joi = require("joi");
const ApiError = require("../../utils/apiError");


const getPartyById = catchAsync(async (req,res) => {
    const party_id = req.params.id
    const company_id = req.query.company_id
    const party = await userService.findOneUser({
       where  : {id : party_id, role_id : 4, company_id},
       include : [{
        model : models.parties,
        required : true 
       }, 
        {
          model: models.party_broker,
          as: 'party_user',
          include: [
            {
              model: models.users,
              as: 'broker'
            },
          ],
        },
      ]
    })

    if(!party){
        throw new ApiError(404, "broker not found")
    }

    res.status(200).json(new ApiResponse(200, {user : party}, "supervisor fetch successfully"))
})

const getParties = catchAsync(async (req,res) => {
    let { page , pageSize,search, sortOn, sortOrder, due_day,due_day_active,creditLimitTo,creditLimitFrom, broker_id} = req.query 
    const company_id = req.query.company_id
    let condition = { role_id : 4, company_id }
    let partiesCondition = {}
    if(sortOn && sortOrder){
        sortOn = sortOn
        sortOrder = sortOrder
    }else{
        sortOn = "id"
        sortOrder = "DESC"
    }

    if(due_day){
        partiesCondition.overdue_day_limit = due_day
    }

    if(broker_id){
        const brokerParties = await models.party_broker.findAll({
            where : {
                broker_id
            }
        })

        if(brokerParties.length){
            condition.id = brokerParties.map((item) => item.party_id)
        }
    }

    if(due_day_active){
        partiesCondition.due_day_limit_active = due_day_active === 'true' ? 1 : 0
    }

    if(creditLimitFrom && creditLimitTo){
        partiesCondition.credit_limit = {
            [Op.between] : [creditLimitFrom, creditLimitTo]
        }
    }

    if(search){
        condition[Op.or] = {
            [Op.or]: [{
                first_name: {
                    [Op.like]:  `%${search}%`,
                },
            },
            {
                last_name: {
                    [Op.like]: `%${search}%`,
                },
            },
            {
                mobile: {
                    [Op.like]: `%${search}%`,
                },
            },
            {
                email: {
                    [Op.like]: `%${search}%`,
                },
            },
            {
                address: {
                    [Op.like]: `%${search}%`,
                },
            },
            {
                gst_no: {
                    [Op.like]: `%${search}%`,
                },
            },
            {
                adhar_no: {
                    [Op.like]: `%${search}%`,
                },
            },
            {
                pancard_no: {
                    [Op.like]: `%${search}%`,
                },
            },
            {
                username: {
                    [Op.like]: `%${search}%`,
                }
            }
            ]
            
        }
    }
    let order = [[sortOn, sortOrder]]
    const partyList = await partyService.getAllParties(condition, partiesCondition,{page ,pageSize},order)
     
    // let row = []
    // for(let party of partyList.rows){
    //     const partySubCompany = await models.users.findAll({
    //         where : {
    //             role_id : 4,
    //             root_user_id : party.id
    //         },
    //         include : [
    //             {
    //                 model : models.parties,
    //                 required : true
    //             }
    //         ]
    //     })

    //     row.push({...party.dataValues, sub_parties : partySubCompany || []})
    // }

    res.status(200).json(new ApiResponse(200, {partyList}, "supervisor fetch successfully"))
})

const getUserMasterParties = catchAsync(async (req,res) => {
    let { page , pageSize,search, sortOn, sortOrder, due_day,due_day_active,creditLimitTo,creditLimitFrom, broker_id} = req.query 
    const company_id = req.query.company_id
    let condition = { role_id : 4, company_id, root_user_id : {
        [Op.eq] : null
    }}
    let partiesCondition = {}
    if(sortOn && sortOrder){
        sortOn = sortOn
        sortOrder = sortOrder
    }else{
        sortOn = "id"
        sortOrder = "DESC"
    }

    if(due_day){
        partiesCondition.overdue_day_limit = due_day
    }

    if(broker_id){
        const brokerParties = await models.party_broker.findAll({
            where : {
                broker_id
            }
        })

        if(brokerParties.length){
            condition.id = brokerParties.map((item) => item.party_id)
        }
    }

    if(due_day_active){
        partiesCondition.due_day_limit_active = due_day_active === 'true' ? 1 : 0
    }

    if(creditLimitFrom && creditLimitTo){
        partiesCondition.credit_limit = {
            [Op.between] : [creditLimitFrom, creditLimitTo]
        }
    }

    if(search){
        condition[Op.or] = {
            [Op.or]: [{
                first_name: {
                    [Op.like]:  `%${search}%`,
                },
            },
            {
                last_name: {
                    [Op.like]: `%${search}%`,
                },
            },
            {
                mobile: {
                    [Op.like]: `%${search}%`,
                },
            },
            {
                email: {
                    [Op.like]: `%${search}%`,
                },
            },
            {
                address: {
                    [Op.like]: `%${search}%`,
                },
            },
            {
                gst_no: {
                    [Op.like]: `%${search}%`,
                },
            },
            {
                adhar_no: {
                    [Op.like]: `%${search}%`,
                },
            },
            {
                pancard_no: {
                    [Op.like]: `%${search}%`,
                },
            },
            {
                username: {
                    [Op.like]: `%${search}%`,
                }
            }
            ]
            
        }
    }
    let order = [[sortOn, sortOrder]]
    const partyList = await partyService.getAllParties(condition, partiesCondition,{page ,pageSize},order)
    
    
    let row = []
    for(let party of partyList.rows){
        const partySubCompany = await models.users.findAll({
            where : {
                role_id : 4,
                root_user_id : party.id
            },
            include : [
                {
                    model : models.parties,
                    required : true,
                },
                {
                    model : models.party_broker,
                    as : "broker",
                }
            ]
        })

        row.push({...party, sub_parties : partySubCompany || []})
    }

    res.status(200).json(new ApiResponse(200, {partyList : {
        rows : row,
        count : partyList.count
    } }, "supervisor fetch successfully"))
})

const createPartyCompanyUnderExistingUser = catchAsync(async (req,res) => {
    const company_id = req.query.company_id
    const user_id = req.user.id

    const schema = Joi.object({
       company_name : Joi.string().required(),
       company_gst_number : Joi.string().required(),
       gst_registered_date : Joi.date().required(),
       gst_date : Joi.date().required(),
       address : Joi.string().required(),
       root_user_id : Joi.number().integer().positive().required(),
    })

    const {value, error} = schema.validate(req.body)
    if (error) {
        throw new ApiError(400, error)
    }

    const user = await models.users.findOne({where : {id : value.root_user_id}})
    const partiesInfo = await models.parties.findOne({where : {user_id : value.root_user_id}})

    const {
        id : root_user_id, ...restUser
    } = user.dataValues

    const {
        id, ...restParity
    } = partiesInfo.dataValues

    const newUser = await models.users.create({...restUser, ...value, company_id, root_user_id})

    await models.parties.create({...restParity, user_id : newUser.id, company_id})

    res.status(200).json(new ApiResponse(200, {}, "party company created successfully"))
})

const partyAmountInfo = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const {root_user_id, startDate, endDate} = req.query ; 
    
    const sub_party_id = await models.sequelize.query(`
        select id from users where root_user_id  = ${root_user_id} 
    `,  {
        type: models.sequelize.QueryTypes.SELECT,
        raw: true,
    }); 

    const party_ids = [+root_user_id];

    // Ensure sub_party_id exists and is an array
    if (Array.isArray(sub_party_id)) {
        sub_party_id.forEach(element => {
            if (element?.id) {
                party_ids.push(element.id);
            }
        });
    }   

    // Sale bill information
    const sale_bill = await models.sequelize.query(`
        SELECT SUM(total_meter) as total_meter, SUM(net_amount) as net_amount, party_id as party  
        FROM sale_bills 
        WHERE company_id = :company_id 
        AND deletedAt IS NULL 
        AND createdAt BETWEEN :startDate AND :endDate 
        AND party_id IN (:party_ids) 
        GROUP BY party_id;
    `, {
        type: models.sequelize.QueryTypes.SELECT,
        raw: true,
        replacements: { 
            company_id, 
            startDate, 
            endDate, 
            party_ids 
        },
    });

    // Job gray sale bill information 
    const job_gray_sale_bill = await models.sequelize.query(`
        SELECT SUM(total_meter) as total_meter, SUM(net_amount) as net_amount, party_id as party  
        FROM sale_bills 
        WHERE company_id = :company_id 
        AND deletedAt IS NULL 
        AND createdAt BETWEEN :startDate AND :endDate 
        AND party_id IN (:party_ids) 
        GROUP BY party_id;
    `, {
        type: models.sequelize.QueryTypes.SELECT,
        raw: true,
        replacements: { 
            company_id, 
            startDate, 
            endDate, 
            party_ids 
        },
    });

    res.status(200).json(new ApiResponse(200, {
        "sale_bill": sale_bill, 
        "job_gray_sale_bill": job_gray_sale_bill
    }, "Party amount info fetch successfully"))
})

module.exports = {
    getPartyById,
    getParties,
    createPartyCompanyUnderExistingUser,
    getUserMasterParties , 
    partyAmountInfo 
}