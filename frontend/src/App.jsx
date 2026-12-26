import { useEffect, useState } from "react";
import {
  signupUser,
  loginUser,
  getPosts,
  createPost,
  toggleLike,
  addComment,
  deletePost
} from "./api";

import "./App.css";

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("token") || ""
  );

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  const [isSignup, setIsSignup] = useState(false);

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: ""
  });

  const [posts, setPosts] = useState([]);
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [comments, setComments] = useState({});

  const [message, setMessage] = useState("");

  // Fetch public posts
  const fetchPosts = async () => {
    try {
      const response = await getPosts();
      setPosts(response.data.posts);
    } catch (error) {
      setMessage("Unable to load posts");
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // Signup and Login
  const handleAuth = async (e) => {
    e.preventDefault();

    try {
      const response = isSignup
        ? await signupUser(form)
        : await loginUser({
          email: form.email,
          password: form.password
        });

      const data = response.data;

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setToken(data.token);
      setUser(data.user);

      setMessage(isSignup ? "Signup successful!" : "Login successful!");

      setForm({
        username: "",
        email: "",
        password: ""
      });

      fetchPosts();

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Something went wrong"
      );
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken("");
    setUser(null);
    setMessage("Logged out successfully");
  };

  // Create Post
  const handleCreatePost = async (e) => {
    e.preventDefault();

    if (!text.trim() && !image) {
      setMessage("Please add text or an image");
      return;
    }

    try {
      const formData = new FormData();

      formData.append("text", text);

      if (image) {
        formData.append("image", image);
      }

      await createPost(formData, token);

      setText("");
      setImage(null);

      document.getElementById("imageInput").value = "";

      setMessage("Post created successfully!");
      fetchPosts();

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Post creation failed"
      );
    }
  };

  // Like Post
  const handleLike = async (postId) => {
    if (!token) {
      setMessage("Please login to like a post");
      return;
    }

    try {
      await toggleLike(postId, token);
      fetchPosts();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to like post"
      );
    }
  };

  const handleDelete = async (postId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this post?"
    );

    if (!confirmDelete) return;

    try {
      await deletePost(postId, token);

      setMessage("Post deleted successfully!");
      fetchPosts();

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to delete post"
      );
    }
  };

  // Add Comment
  const handleComment = async (postId) => {
    const commentText = comments[postId] || "";

    if (!commentText.trim()) {
      return;
    }

    if (!token) {
      setMessage("Please login to comment");
      return;
    }

    try {
      await addComment(postId, commentText, token);

      setComments({
        ...comments,
        [postId]: ""
      });

      fetchPosts();

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Comment failed"
      );
    }
  };

  return (
    <div className="app">

      <header className="navbar">
        <img
          src="/minisocial-logo.png"
          alt="MiniSocial Logo"
          className="brand-logo"
        />

        {user ? (
          <div className="user-section">
            <span>Hi, {user.username}</span>
            <button onClick={logout}>Logout</button>
          </div>
        ) : (
          <span>Connect with people</span>
        )}
      </header>

      <main className="container">

        {message && (
          <p className="message">{message}</p>
        )}

        {!token && (
          <section className="auth-card">
            <h2>
              {isSignup ? "Create Account" : "Welcome Back"}
            </h2>

            <form onSubmit={handleAuth}>

              {isSignup && (
                <input
                  type="text"
                  placeholder="Username"
                  value={form.username}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      username: e.target.value
                    })
                  }
                  required
                />
              )}

              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) =>
                  setForm({
                    ...form,
                    email: e.target.value
                  })
                }
                required
              />

              <input
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={(e) =>
                  setForm({
                    ...form,
                    password: e.target.value
                  })
                }
                required
              />

              <button type="submit" className="primary-btn">
                {isSignup ? "Sign Up" : "Login"}
              </button>

            </form>

            <p>
              {isSignup
                ? "Already have an account?"
                : "Don't have an account?"}

              <button
                className="link-btn"
                onClick={() => setIsSignup(!isSignup)}
              >
                {isSignup ? "Login" : "Sign Up"}
              </button>
            </p>
          </section>
        )}

        {token && (
          <section className="create-card">
            <h2>Create a Post</h2>

            <form onSubmit={handleCreatePost}>

              <textarea
                placeholder="What's on your mind?"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />

              <input
                id="imageInput"
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setImage(e.target.files[0])
                }
              />

              <button type="submit" className="primary-btn">
                Publish Post
              </button>

            </form>
          </section>
        )}

        <section className="feed">
          <h2>Public Feed</h2>

          {posts.length === 0 && (
            <p>No posts yet. Be the first to post!</p>
          )}

          {posts.map((post) => (
            <article className="post-card" key={post._id}>

              <h3>{post.username}</h3>

              <p>{post.text}</p>

              {post.image && (
                <img
                  src={post.image}
                  alt="Post"
                  className="post-image"
                />
              )}

              <div className="post-actions">

                <button onClick={() => handleLike(post._id)}>
                  ❤️ {post.likesCount ?? post.likes?.length ?? 0} Likes
                </button>

                <span>
                  💬 {post.commentsCount ?? post.comments?.length ?? 0} Comments
                </span>

              </div>


              {user && post.user?.toString() === user.id && (
                <button
                  className="delete-btn"
                  onClick={() => handleDelete(post._id)}
                >
                  🗑 Delete
                </button>
              )}

              <div className="comments-list">
                {post.comments?.map((comment, index) => (
                  <p key={comment._id || index}>
                    <strong>{comment.username}:</strong>{" "}
                    {comment.text}
                  </p>
                ))}
              </div>

              {token && (
                <div className="comment-input">
                  <input
                    type="text"
                    placeholder="Write a comment..."
                    value={comments[post._id] || ""}
                    onChange={(e) =>
                      setComments({
                        ...comments,
                        [post._id]: e.target.value
                      })
                    }
                  />

                  <button
                    onClick={() => handleComment(post._id)}
                  >
                    Comment
                  </button>
                </div>
              )}

            </article>
          ))}
        </section>

      </main>
    </div>
  );
}

export default App;