const express = require("express");
const router = express.Router();

const authenticate = require("../middlewares/authenticate");
const validate = require("../middlewares/validate");
const schemas = require("../schemas");
const likesController = require("../controllers/likes");

router.use(authenticate);

router.post("/", validate(schemas.toggleLikeSchema, "body"), likesController.toggleLike);
router.get("/count", validate(schemas.getLikeSchema, "query"), likesController.getLikesCount);
router.get("/check", validate(schemas.getLikeSchema, "query"), likesController.checkLike);
router.get("/users/:userId", likesController.getUserLikes);

module.exports = router;
