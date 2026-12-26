const upload = require("../middleware/uploadMiddleware");
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    createPost,
    getPosts,
    toggleLike,
    addComment,
    deletePost
} = require("../controllers/postController");
// Public feed
router.get("/", getPosts);

// Protected routes
router.post("/", protect, upload.single("image"), createPost);
router.put("/:id/like", protect, toggleLike);
router.post("/:id/comment", protect, addComment);
router.delete("/:id", protect, deletePost);

module.exports = router;