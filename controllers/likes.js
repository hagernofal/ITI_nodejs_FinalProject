const LikeService = require("../services/likes");
const APIError = require("../utils/APIError");

const toggleLike = async (req, res) => {
  const { targetType, targetId } = req.body;

  const result = await LikeService.toggleLike(
    req.user.userId,
    targetType,
    targetId
  );

  res.json(result);
};

const getLikesCount = async (req, res) => {
  const { targetType, targetId } = req.query;

  const count = await LikeService.getLikesCount(targetType, targetId);

  res.json({ count });
};

const checkLike = async (req, res) => {
  const { targetType, targetId } = req.query;

  const liked = await LikeService.isLikedByUser(
    req.user.userId,
    targetType,
    targetId
  );

  res.json({ liked });
};

const getUserLikes = async (req, res) => {
  const result = await LikeService.getUserLikes(
    req.params.userId,
    req.query
  );

  res.json(result);
};

module.exports = {
  toggleLike,
  getLikesCount,
  checkLike,
  getUserLikes,
};
