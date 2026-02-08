const express = require("express");
const router = express.Router();

const authenticate = require("../middlewares/authenticate");
const validate = require("../middlewares/validate");
const schemas = require("../schemas");
const commentsController = require("../controllers/comments");

router.use(authenticate);

router.post("/", validate(schemas.comments.createCommentSchema), commentsController.createComment);
router.get("/", validate(schemas.comments.getAllCommentsSchema, "query"), commentsController.getAllComments);
router.get("/:id", commentsController.getCommentById);
router.patch("/:id", validate(schemas.comments.updateCommentSchema), commentsController.updateCommentById);
router.delete("/:id", commentsController.deleteCommentById);
router.get("/posts/:postId", commentsController.getCommentsByPost);

module.exports = router;
