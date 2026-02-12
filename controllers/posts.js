const Post = require("../models/posts");
const PostService = require("../services/posts");
const APIError = require("../utils/APIError");
const { uploadImage, deleteImage, getImageUrl } = require("../services/imageKit");

const sharp = require("sharp");
// create
const createPost = async (req, res) => {
    const { title, content, author } = req.body;

    if (!title || !content || !author) {
        throw new APIError("All fields are required", 400);
    }

    const post = await PostService.createPost(req.body, req.user.userId);
    res.status(201).json(post);
};

// get all
const getAllPosts = async (req, res) => {
    const result = await PostService.getAllPosts(req.query, req.user.userId);
    res.json(result);
};

// get by id
const getPostById = async (req, res) => {
    const { id } = req.params;

    const post = await PostService.getPostById(id, req.user.userId);

    if (!post) {
        throw new APIError("Post not found", 404);
    }

    res.status(200).json({ message: "Post retrieved successfully", post });
};

// update
const updatePostById = async (req, res) => {
    const { id } = req.params;
    if (!req.body || Object.keys(req.body).length === 0) {
        throw new APIError("At least one field must be provided for update", 400);
    }
    const post = await PostService.updatePostById(id, req.body, req.user.userId);

    if (!post) {
        throw new APIError("Post not found", 404);
    }

    res.status(200).json({ message: "Post updated successfully", post });
};

// delete
const deletePostById = async (req, res) => {
    const { id } = req.params;
    const post = await PostService.deletePostById(id, req.user.userId);

    if (!post) {
        throw new APIError("Post not found", 404);
    }

    res.status(200).json({ message: "Post deleted successfully" });
};
const uploadPostImages = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  if (post.userId.toString() !== req.user.userId) return res.status(403).json({ message: "Forbidden" });
  if (!req.files || req.files.length === 0) 
    return res.status(400).json({ message: "No files uploaded" });

  const uploadedImages = [];

  for (const file of req.files) {
    const compressedBuffer = await sharp(file.buffer)
      .resize(800, 800, { fit: "inside" })
      .webp({ quality: 80 })
      .toBuffer();

    const result = await uploadImage(
      { ...file, buffer: compressedBuffer },
      "posts",
      `post_${post._id}_${Date.now()}`
    );

    uploadedImages.push({
      full: result.url,
      thumb: getImageUrl({
    path: result.filePath,
    transformations: [{ width: 150, height: 150, crop: "maintain_ratio" }]
    }),
      fileId: result.fileId,
      filePath: result.filePath
    });
  }

  post.images.push(...uploadedImages);
  await post.save();

  res.status(200).json({ message: "Images uploaded successfully", images: post.images });
};


const deletePostImage = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  if (post.userId.toString() !== req.user.userId) return res.status(403).json({ message: "Forbidden" });

  const image = post.images.find(img => img.fileId === req.params.imageId);
  if (!image) return res.status(404).json({ message: "Image not found" });

  await deleteImage(image.fileId);

  post.images = post.images.filter(img => img.fileId !== req.params.imageId);
  await post.save();

  res.status(200).json({ message: "Image deleted successfully" });
};

module.exports = {
    createPost,
    getAllPosts,
    getPostById,
    updatePostById,
    deletePostById,
    uploadPostImages,
    deletePostImage
};
