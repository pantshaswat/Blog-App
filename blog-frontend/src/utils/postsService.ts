import api from './api';

export interface CreatePostData {
  title: string;
  content: string;
}

export interface UpdatePostData {
  title: string;
  content: string;
}

export const postsService = {
  async getPosts(page = 1, pageSize = 10) {
    const response = await api.get(`/posts/?page=${page}&page_size=${pageSize}`);
    return response.data;
  },

  async getPost(id: number) {
    const response = await api.get(`/posts/${id}/`);
    return response.data;
  },

  async createPost(data: CreatePostData) {
    const response = await api.post('/posts/create/', data);
    return response.data;
  },

  async updatePost(id: number, data: UpdatePostData) {
    const response = await api.put(`/posts/${id}/update/`, data);
    return response.data;
  },

  async deletePost(id: number) {
    const response = await api.delete(`/posts/${id}/delete/`);
    return response.data;
  },
};