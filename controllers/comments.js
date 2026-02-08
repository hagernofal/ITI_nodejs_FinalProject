const CommentService = require("../services/comments");
const APIError = require("../utils/APIError");
const EmailService = require("../services/email");
const Post = require("../models/posts");
const Comment = require("../models/comments");
const User = require("../models/users");

const createComment = async (req, res) => {
  const comment = await CommentService.createComment(req.body, req.user.userId);

  const post = await Post.findById(comment.postId).populate("userId");

  const commenter = await User.findById(req.user.userId);

  if (!comment.parentCommentId){

    if (post && post.userId && post.userId._id.toString() !== req.user.userId.toString()) {
      await EmailService.sendCommentNotification(
        post.userId,
        commenter,
        post,
        comment
      );
    }

  }
  else
  {
    const parentComment = await Comment.findById(comment.parentCommentId).populate("userId");
    if(
      parentComment &&
      parentComment.userId &&
      parentComment.userId._id.toString() !== req.user.userId.toString()
    ){
      await EmailService.sendReplyNotification(
        parentComment.userId,
        commenter,
        parentComment,
        comment
      );
    }
  }
  res.status(201).json({ message: "Comment created", comment });
};

const getAllComments = async (req, res) => {
  const result = await CommentService.getAllComments(req.query, req.user.userId);
  res.json(result);
};

const getCommentById = async (req, res) => {
  const comment = await CommentService.getCommentById(req.params.id, req.user.userId);
  if (!comment) throw new APIError("Comment not found", 404);
  res.json(comment);
};

const updateCommentById = async (req, res) => {
  const comment = await CommentService.updateCommentById(req.params.id, req.body, req.user.userId);
  if (!comment) throw new APIError("Comment not found", 404);
  res.json({ message: "Comment updated successfully", comment });
};

const deleteCommentById = async (req, res) => {
  const comment = await CommentService.deleteCommentById(req.params.id, req.user.userId);
  if (!comment) throw new APIError("Comment not found", 404);
  res.json({ message: "Comment deleted successfully" });
};

const getCommentsByPost = async (req, res) => {
  const comments = await CommentService.getCommentsByPost(req.params.postId, req.user.userId);
  res.json(comments);
};

module.exports = {
  createComment,
  getAllComments,
  getCommentById,
  updateCommentById,
  deleteCommentById,
  getCommentsByPost,
};
