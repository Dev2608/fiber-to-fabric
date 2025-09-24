const twilio = require('twilio');
const { SID, TOKEN, SENDER } = require("../constants/twilio.constants")
const client = twilio(SID, TOKEN)
const models = require("../models");
const { generateOTP } = require('../utils/generateOTP');
const { default: axios } = require('axios');

const createOtp = async (payload) => {
    try {
        return await models.otps.create(payload)
    } catch (error) {
        console.log(error)
        throw error
    }
}

const  sendOtp= async ({to, user_id }) => {
    try {
        const FAST2SMS_API_KEY = process.env.FAST2SMS_API_KEY; // Replace with your Fast2SMS API Key
        if (to.startsWith('+91')) {
            to = to.slice(3); // Remove the first 3 characters (+91)
        }

        const otp = generateOTP();
        // const message = await client.messages.create({
        //     body: `Your verification code is : ${otp}`,
        //     from: SENDER,
        //     to
        // })

        const response = await axios.post(
            'https://www.fast2sms.com/dev/bulkV2',
            {
                route: 'q', // Route type (change based on your Fast2SMS account settings)
                message: `Your verification code is : ${otp}`,
                language: 'english', // Adjust if using other languages
                numbers: to, // Comma-separated string for multiple numbers
            },
            {
                headers: {
                    authorization: FAST2SMS_API_KEY,
                    'Content-Type': 'application/json',
                },
            }
        );

        return await createOtp({
            otp, reason: 'PHONE VALIDATE',
            user_id
        })

    } catch (error) {
        console.log(error);
        throw error
    }
}

// const sendPasswordToMobileNumber = async ({ to , message }) => {
//     try {
//         return await client.messages.create({
//             body: message,
//             from: SENDER,
//             to
//         })
//     } catch (error) {
//         console.log(error);
//         throw error
//     }
// }
const sendPasswordToMobileNumber = async ({ to, message }) => {
    try {
        const FAST2SMS_API_KEY = process.env.FAST2SMS_API_KEY; // Replace with your Fast2SMS API Key
        if (to.startsWith('+91')) {
            to = to.slice(3); // Remove the first 3 characters (+91)
        }
        const response = await axios.post(
            'https://www.fast2sms.com/dev/bulkV2',
            {
                route: 'q', // Route type (change based on your Fast2SMS account settings)
                message: message,
                language: 'english', // Adjust if using other languages
                numbers: to, // Comma-separated string for multiple numbers
            },
            {
                headers: {
                    authorization: FAST2SMS_API_KEY,
                    'Content-Type': 'application/json',
                },
            }
        );

        // Check if the SMS was sent successfully
        if (response.data && response.data.return) {
            return { success: true, data: response.data };
        } else {
            throw new Error('Failed to send SMS');
        }
    } catch (error) {
        console.error('Error sending SMS:', error);
        throw error;
    }
};

const findOneOTP = async(query)=>{
    try {
        return models.otps.findOne(query) 
    } catch (error) {
        console.log('error ocure in findOneOtp', error)
        throw error
    }
} 

module.exports = {
    sendOtp,
    createOtp,
    findOneOTP,
    sendPasswordToMobileNumber
}
