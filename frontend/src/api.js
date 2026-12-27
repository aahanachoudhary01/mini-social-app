import axios from "axios";

const API = axios.create({
    baseURL: "https://mini-social-app-or5o.onrender.com/api"
});

export const signupUser = (data) =>
    API.post("/auth/signup", data);

export const loginUser = (data) =>
    API.post("/auth/login", data);

export const getPosts = () =>
    API.get("/posts");

export const createPost = (formData, token) =>
    API.post("/posts", formData, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

export const toggleLike = (postId, token) =>
    API.put(`/posts/${postId}/like`, {}, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

export const addComment = (postId, text, token) =>
    API.post(`/posts/${postId}/comment`, { text }, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

export const deletePost = (postId, token) =>
    API.delete(`/posts/${postId}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });