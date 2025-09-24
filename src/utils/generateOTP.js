const otpGenerator = require('otp-generator');
module.exports.generateOTP = () => {
  const OTP = otpGenerator.generate(4, { lowerCaseAlphabets: false, upperCaseAlphabets: false, specialChars: false });
  return OTP;
};

module.exports.genrateRandomPassword = () => {
    const randomNumber = Math.floor(Math.random() * 900000) + 100000;
    return randomNumber.toString();
}