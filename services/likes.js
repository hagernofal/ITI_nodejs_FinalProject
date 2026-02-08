const Post = require("../models/posts");
const Comment = require("../models/comments");
const Like = require("../models/likes");
const APIError = require("../utils/APIError");

const toggleLike = async (userId, targetType, targetId) => {
 
  let target;
  if (targetType === "Post") {
    target = await Post.findById(targetId);
  } else if (targetType === "Comment") {
    target = await Comment.findById(targetId);
  } else {
    throw new APIError("Invalid targetType", 400);
  }

  if (!target) {
    throw new APIError(`${targetType} not found`, 404);
  }

  const existingLike = await Like.findOne({ userId, targetType, targetId });

  if (existingLike) {
    await existingLike.deleteOne();
    await target.decrementLikes();  
    return { like: false, likesCount: target.likes };
  } else {
    await Like.create({ userId, targetType, targetId });
    await target.incrementLikes(); 
    return { like: true, likesCount: target.likes };
  }
};


const getLikesCount = async (targetType, targetId) => {
  return await Like.countDocuments({ targetType, targetId });
};

const isLikedByUser = async (userId, targetType, targetId) => {
  const like = await Like.findOne({ userId, targetType, targetId });
  return !!like;
};

const getUserLikes = async (userId, { page = 1, limit = 10 }) => {
  page = Number(page);
  limit = Number(limit);

  const skip = (page - 1) * limit;

  const likes = await Like.find({ userId })
    .skip(skip)
    .limit(limit)
    .lean();

  const total = await Like.countDocuments({ userId });

  return {
    likes,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

module.exports = {
  toggleLike,
  getLikesCount,
  isLikedByUser,
  getUserLikes,
};
