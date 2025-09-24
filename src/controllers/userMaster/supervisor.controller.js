const { supervisorService, userService } = require("../../services")
const models = require('../../models')
const catchAsync = require("../../utils/catchAsync")
const { ApiResponse } = require("../../utils/apiResponse")
const { user_role } = require("../../constants/user_role")
const pagination = require("../../utils/pagination")
const { Op } = require("sequelize")

const getSupervisorById = catchAsync(async (req, res) => {
    const supervisor_id = req.params.id
    const company_id = req.query.company_id
    
    const supervisor = await userService.findOneUser({
       where  : {id : supervisor_id,company_id},
       include : [
    // {
    //     model : models.supervisor_companies,
    //     required : true 
    //    }
       {
        model : models.supervisors,
        required : true
       }]
    })
    if(!supervisor){
        throw new ApiError(404, "broker not found")
    }

    res.status(200).json(new ApiResponse(200, {user : supervisor}, "supervisor fetch successfully"))
    
})

const getSupervisors = catchAsync(async (req,res) => {
    let {company_id, page , pageSize,search, sortOn, sortOrder} = req.query 
    const companyConditoin = { company_id }

    if(sortOn && sortOrder){
        sortOn = sortOn
        sortOrder = sortOrder
    }else{
        sortOn = "id"
        sortOrder = "DESC"
    }
    let condition = {role_id : 2, company_id}
    if(search){
        console.log(search)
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
    const order = [[sortOn, sortOrder]]
    const supervisorList = await supervisorService.getAllSupervisors(condition, companyConditoin, {page ,pageSize}, order)

    res.status(200).json(new ApiResponse(200, {supervisorList}, "supervisor fetch successfully"))
})


module.exports = {
    getSupervisorById,
    getSupervisors
}