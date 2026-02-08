const Comment = require("../models/comments");
const Post = require("../models/posts");
const APIError = require("../utils/APIError");

// Create comment or reply
const createComment = async (data, userId) => {
  const comment = await Comment.create({ ...data, userId });
  return comment;
};

// Get all comments with pagination
const getAllComments = async ({ page = 1, limit = 10, postId }, userId) => {
  const skip = (page - 1) * limit;
  const filter = postId ? { postId } : {};

  const comments = await Comment.find(filter)
    .skip(skip)
    .limit(limit)
    .populate("userId", "name email")
    .lean();

  const commentsWithOwner = comments.map((c) => ({
    ...c,
    isOwner: c.userId._id.toString() === userId.toString(),
  }));

  const total = await Comment.countDocuments(filter);

  return {
    comments: commentsWithOwner,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

// Get comment by id
const getCommentById = async (id, userId) => {
  const comment = await Comment.findById(id).populate("userId", "name email").lean();
  if (!comment) return null;

  comment.isOwner = comment.userId._id.toString() === userId.toString();
  return comment;
};

// Update comment (author only)
const updateCommentById = async (id, data, userId) => {
  const comment = await Comment.findById(id);
  if (!comment) return null;

  if (comment.userId.toString() !== userId.toString())
    throw new APIError("Forbidden: You are not the owner", 403);

  Object.assign(comment, data, { isEdited: true, editedAt: new Date() });
  await comment.save();
  return comment;
};

// Delete comment (author or post author)
const deleteCommentById = async (id, userId) => {
  const comment = await Comment.findById(id).populate("postId");
  if (!comment) return null;

  if (
    comment.userId.toString() !== userId.toString() &&
    comment.postId.userId.toString() !== userId.toString()
  )
    throw new APIError("Forbidden: You cannot delete this comment", 403);

  await Comment.deleteOne({ _id: id });
  return comment;
};

// Get comments by post
const getCommentsByPost = async (postId, userId) => {
  const comments = await Comment.find({ postId })
    .populate("userId", "name email")
    .populate("postId", "title author")
    .lean();

  return comments.map((c) => ({
    ...c,
    isOwner: c.userId._id.toString() === userId.toString(),
  }));
};

module.exports = {
  createComment,
  getAllComments,
  getCommentById,
  updateCommentById,
  deleteCommentById,
  getCommentsByPost,
};
