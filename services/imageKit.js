const ImageKit = require("@imagekit/nodejs");
const sharp = require("sharp");

const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
});

const uploadImage = async (file, folder, fileName) => {
  const buffer = await sharp(file.buffer)
    .resize({ width: 1024 })
    .jpeg({ quality: 80 })
    .toBuffer();

  const base64File = buffer.toString("base64");

  const result = await imagekit.files.upload({
    file: base64File,
    fileName,
    folder,
    useUniqueFileName: true
  });

  return result; 
};

const deleteImage = async (fileId) => {
  return await imagekit.files.delete(fileId);
};

const getImageUrl = ({ path, transformations = [] }) => {
  return `${process.env.IMAGEKIT_URL_ENDPOINT}${path}?tr=${transformations.map(t => `w-${t.width},h-${t.height},c-${t.crop}`).join(":")}`;
};

module.exports = { uploadImage, deleteImage, getImageUrl };
