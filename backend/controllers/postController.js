const cloudinary = require("../config/cloudinary");
const Post = require("../models/Post");
const User = require("../models/User");

// 1. Create Post
const createPost = async (req, res) => {
    try {
        const { text } = req.body;

        let imageUrl = "";

        if ((!text || !text.trim()) && !req.file) {
            return res.status(400).json({
                message: "Please add text or an image"
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (req.file) {
            const result = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    { folder: "mini-social-app" },
                    (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    }
                );

                stream.end(req.file.buffer);
            });

            imageUrl = result.secure_url;
        }

        const post = await Post.create({
            user: user._id,
            username: user.username,
            text: text || "",
            image: imageUrl
        });

        res.status(201).json({
            message: "Post created successfully",
            post
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 2. Get Public Feed with Pagination
const getPosts = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = 5;
        const skip = (page - 1) * limit;

        const posts = await Post.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalPosts = await Post.countDocuments();

        const formattedPosts = posts.map(post => ({
            ...post.toObject(),
            likesCount: post.likes.length,
            commentsCount: post.comments.length
        }));

        res.json({
            currentPage: page,
            totalPages: Math.ceil(totalPosts / limit),
            totalPosts,
            posts: formattedPosts
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// 3. Like / Unlike Post
const toggleLike = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const alreadyLiked = post.likes.some(
            like => like.userId.toString() === user._id.toString()
        );

        if (alreadyLiked) {
            post.likes = post.likes.filter(
                like => like.userId.toString() !== user._id.toString()
            );
        } else {
            post.likes.push({
                userId: user._id,
                username: user.username
            });
        }

        await post.save();

        res.json({
            message: alreadyLiked ? "Post unliked" : "Post liked",
            likesCount: post.likes.length,
            likes: post.likes
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// 4. Add Comment
const addComment = async (req, res) => {
    try {
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                message: "Comment cannot be empty"
            });
        }

        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        post.comments.push({
            userId: user._id,
            username: user.username,
            text: text.trim()
        });

        await post.save();

        res.status(201).json({
            message: "Comment added successfully",
            commentsCount: post.comments.length,
            comments: post.comments
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Delete own post
const deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        // Check post ownership
        if (post.user.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can only delete your own posts"
            });
        }

        await Post.findByIdAndDelete(req.params.id);

        res.json({
            message: "Post deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createPost,
    getPosts,
    toggleLike,
    addComment,
    deletePost
};