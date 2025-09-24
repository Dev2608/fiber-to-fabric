const AWS = require("aws-sdk");
var URL = require('url');

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_S3_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_S3_SECRET_ACCESS_KEY,
})

const s3imageUpload = async (file, dir) => {
  let DateTime = Date.now();
  const uploadedImage = await s3.upload({
    Bucket: `${process.env.AWS_S3_BUCKET_NAME}`,
    Key: `images/${dir}/${DateTime}.${file.mimetype.split('/')[1]}`,
    Body: file.data,
    ContentType: file.mimetype
  }).promise()
  return { url: uploadedImage.Location, fileName: `${DateTime}.${file.mimetype.split('/')[1]}` }
}

const deleteImageFromS3 = async (url) => {
  try {
    if (!url.includes(`${process.env.AWS_S3_BUCKET_NAME}`)){
      throw new Error(`S3 URL is not valid`);
    }
    const parsedURL = URL.parse(url);
    const splittedArray = parsedURL.pathname.split('/')
    var params = {
      Bucket: `${process.env.AWS_S3_BUCKET_NAME}`,
      Key: `images/${splittedArray[2]}/${splittedArray[3]}`
    };
    const deleteImageResponse = await s3.deleteObject(params).promise();
    return deleteImageResponse;
  } catch (error) {
    console.log('error in deleteImageFromS3', error);
    throw error;
  }
};

module.exports = { s3imageUpload, deleteImageFromS3 }