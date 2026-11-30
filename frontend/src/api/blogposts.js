import { apiRequest } from "./client.js";

// GET /api/blogposts → alle blogposts
export const getBlogposts = signal =>
  apiRequest("/blogposts", { signal });

// GET /api/blogposts/1 → één blogpost
export const getBlogpost = (id, signal) =>
  apiRequest(`/blogposts/${id}`, { signal });

// POST /api/blogposts → nieuwe blogpost
// blogpost = { titel, inhoud, publicatiedatum }
export const createBlogpost = blogpost =>
  apiRequest("/blogposts", { method: "POST", body: blogpost });

// PUT /api/blogposts/1 → blogpost wijzigen
export const updateBlogpost = (id, blogpost) =>
  apiRequest(`/blogposts/${id}`, { method: "PUT", body: blogpost });

// DELETE /api/blogposts/1 → blogpost verwijderen
export const deleteBlogpost = id =>
  apiRequest(`/blogposts/${id}`, { method: "DELETE" });