const catchAsync = require("../utils/catchAsync")
const Joi = require("joi")
const emailValidator = require("email-validator");
const {userService , otpService, companyService}  = require("../services");
const _ = require("lodash");
const models = require("../models")
const { sign, verify } = require('jsonwebtoken');
const bcrypt = require("bcryptjs");
const { schemaValidate } = require("../utils/schemaValidate");
const ApiError = require("../utils/apiError");
const { ApiResponse } = require("../utils/apiResponse");
const { genrateRandomPassword } = require("../utils/generateOTP");
const { stripe, createCustomer } = require("../utils/stripe");
const salt = bcrypt.genSaltSync(10);

const signUp = catchAsync(async (req , res) => {
    const t = await models.sequelize.transaction(); 
        const { body } = req;
        const authSchema = Joi.object().keys({
          first_name: Joi.string().optional(),
          last_name: Joi.string().optional(),
          mobile: Joi.string().optional(),
          email: Joi.string().email({ minDomainSegments: 2 }).message("Email Address is not valid").optional(),
          address: Joi.string().optional(),
          registration_step: Joi.number().optional().default(1),
          role_id: Joi.number().optional().default(1),
          password: Joi.string().required(),
          gst_no: Joi.string().optional(),
          adhar_no: Joi.string().optional().pattern(/^\d{12}$/),
          pancard_no: Joi.string().optional(),
          username: Joi.string().optional(),
          });

          const companyDataSchema = Joi.object({
            gst_no: Joi.string().required(),
            owner_name: Joi.string().required(),
            owner_mobile: Joi.string(),
            pancard_no: Joi.string().required(),
            adhar_no: Joi.string().required(), // Add AadharRegex if needed
            company_contact: Joi.string()
              .required()
              .pattern(/^\+?[1-9]\d{1,14}$/),
            company_name: Joi.string().required(),
            company_unit: Joi.string().required(),
            bill_number_format: Joi.string().required(),
            company_email: Joi.string().email().required(),
            country: Joi.string().required(),
            state: Joi.string().required(),
            city: Joi.string().required(),
            pincode: Joi.string().pattern(/^\d+$/).required(), // Ensures numeric pincode
            bill_title: Joi.string().required(),
            company_types: Joi.array().items(Joi.string()).required(),
            address_line_1: Joi.string().required(),
            address_line_2: Joi.string().allow(""),
            bank_name: Joi.string().required(),
            ifsc_code: Joi.string().required(),
            account_number: Joi.string().required(),
            account_type: Joi.string().valid("SAVINGS", "CURRENT", "CC").required(), // Add more types if needed
          });
          

          let { value, error } = authSchema.validate(body.signUpData);
          let {value : companyValue, error: companyError} = companyDataSchema.validate(body.companyData);
           
          companyValue.first_name = value.first_name
          companyValue.last_name = value.last_name
          companyValue.mobile = value.mobile
          companyValue.email = value.email
          companyValue.address = value.address
          if(companyError){
            throw new ApiError(401, companyError)
          }
          
          if (error) {
            throw new ApiError(401, error)
          }

          if (!emailValidator.validate(value.email)) {
            throw new ApiError(422,"Email Address is not valid" )
          }
          
          const existUser = await userService.findOneUser({
            where : {
                mobile : value.mobile
            }
          })

        //   console.log(user)
          if(!_.isEmpty(existUser)){
            throw new ApiError(400, "User exist with same mobile number.")
          }

          if(_.has(value, 'password')){
            value.password = bcrypt.hashSync(value.password, salt);
          }

          if(value.email && process.env.STRIPE_SECRET_KEY){
            value.email = value.email.toLowerCase()
            value.fullName = value.first_name + " " + value.last_name

            value.stripe_customer_id = await createCustomer(value.email)
          }

        //   create user and added into token 
        const user = await userService.createUser(value)
        
        if(!_.isEmpty(existUser)){
          throw new ApiError(500, "Fail User creation.")
        }

        const company = await companyService.createCompany({...companyValue, user_id : user.id});

    if(value.company_types){
        const companyType = await companyService.createCompanyType(companyValue.company_types.map(type => ({company_type: type, company_id : company.id})));
        company.dataValues.company_types = companyType
    }

    if(companyValue.bank_name && companyValue.account_number){
      const existCompany = await companyService.findOneCompanyBankDetail({
          where : {
              bank_name : companyValue.company_name,
              company_id : company.id,
              account_number : companyValue.account_number
          }
      })

      if(!existCompany){
          const companyBank = await companyService.createBankDetails({
              company_id : company.id,
              created_by : req.user.id,
              account_type : "saving",
              ...companyValue
          });
      }
  }

         const message = await otpService.sendOtp({ to : value.mobile, user_id : user.dataValues.id})
         
        const token = sign({ user }, process.env.JWT_SECRET, {
            expiresIn: '1d'
        })

     return res.status(200).json(new ApiResponse(200, {user , token}, "User created successfully"))
 })

const verifyOTP = catchAsync(async (req , res) => {
        const otp = req.body.otp

         const otpDetails = await otpService.findOneOTP({
            where : {
                otp, user_id : req.user.id,
                updatedAt : {
                    [models.Sequelize.Op.gte]: models.Sequelize.literal("DATE_SUB(NOW(), INTERVAL 1 MINUTE)")
                }     
            },
            order: [['createdAt', 'DESC']]
         })

         if(_.isEmpty(otpDetails)){
               throw new ApiError(500, "OTP varification Fail")
         }
         
         const UpdatedUser = await userService.updateUser({
            otp_verified : 1,
            registration_step: 2
         }, {
            where : {
                id : req.user.id
            }
         })
         
         return res.status(200).json(new ApiResponse(200, null, "OTP verification Done Successfully"))
})

const resendOTP = catchAsync(async (req , res) => {
    try {
        const { id , mobile} = req.user
        const message = await otpService.sendOtp({to : mobile, user_id : id})
        return res.status(200).json(new ApiResponse(200, null , `OTP Sended on ${mobile}`))
    } catch (error) {
      throw new ApiError(500, error)
    }
})

const forgetPassword = catchAsync(async (req , res) => {
  try {
      const {mobile} = req.body
      const user = await userService.findOneUser({where : {mobile : req.body.mobile}})
      const message = await otpService.sendOtp({to : mobile, user_id : user.dataValues.id})
      const token = sign({ user }, process.env.JWT_SECRET, {
        expiresIn: '1d'
       })
      return res.status(200).json(new ApiResponse(200, {token} , `OTP Sended on ${mobile}`))
  } catch (error) {
    throw new ApiError(500, error)
  }
})

const login = catchAsync(async (req, res) => {
  const authSchema = Joi.object().keys({
    mobile: Joi.string().required(),
    password : Joi.string().required(),
  });

  let { value, error } = authSchema.validate(req.body);
  
  if (error) {
    throw new ApiError(401, error)
  }

  const userData = await userService.findOneUser({
    attributes : {
        include : ['password']
    },
    where :  {
        mobile : value.mobile
    }
  })
  
  if(!userData){
    throw new ApiError(404, "User not exist.")
  }

  console.log(userData);
  
  
  const user = userData?.dataValues

      const token = sign({ user }, process.env.JWT_SECRET, {
        expiresIn: '1d'
        })

      if (bcrypt.compareSync(value.password, user.password)){
        if(user.registration_step === 1){
          const otpRes = await otpService.sendOtp({to :user.mobile, user_id : user.id })
        
          if (!otpRes) 
              throw new ApiError(500, "fail to send otp")
        }
        return res.status(200).json(new ApiResponse(200, {user , token}, "login sucessfully"))
            
      }
    throw new ApiError(404, "Your password or user is wrong")
})


const getCurrentUser = catchAsync(async (req,res) => {
  res.status(200).json(new ApiResponse(200, {user : req.user}, "current user fetch sucessfully"))
})

const resetPassword = catchAsync(async (req,res) => {
   const passwordSchema = Joi.object().keys({
    oldPassword : Joi.string().required(), 
    password : Joi.string().required(),
  });
  let { value, error } = passwordSchema.validate(req.body);
  
  if (error) {
    throw new ApiError(401, error)
  }
  
  const userResponse = await userService.findOneUser({attributes : ["password"],where : {id : req.user.id}})
  if(bcrypt.compareSync(value.oldPassword, userResponse.dataValues.password)){
    value.password = bcrypt.hashSync(value.password, salt);
  }else{
    throw new ApiError(401, "old Password must be match before changes to new.")
  }

  const user = await userService.updateUser({password : value.password}, {where : {id : req.user.id} })
  res.status(200).json(new ApiResponse(200, null,"Password update succesfully"))
})

const resendPasswordTouserMaster = catchAsync(async (req,res) => {
  const id = req.params.id
  const user = await userService.findOneUser({where : {id}})

  if(!user){
    throw new ApiError(404, "User not found")
  }
  let password = genrateRandomPassword()
  if(password){
        password = bcrypt.hashSync(password, salt);
  }
  await otpService.sendPasswordToMobileNumber({to: user.mobile, message : `Your login credentials for Fiber to Fabric are: Username - ${user.username}, Password - ${password}.`})
  
  await userService.updateUser({password}, {where : {id : user.id}})
  res.status(200).json(new ApiResponse(200, null, "Password resend successfully to user."))
})



 module.exports = {
    signUp,
    verifyOTP,
    resendOTP,
    login,
    getCurrentUser,
    resetPassword,
    forgetPassword,
    resendPasswordTouserMaster
 }