import { useState, useEffect, useCallback } from 'react';
import { IPost, PlatformStatus } from '../types';
import { postsApi } from '../services/api';

interface CreatePostRequest {
  userId: string;
  botId: string;
  name: string;
  content: {
    text: string;
    images?: string[];
    video?: string;
  };
  platforms: PlatformStatus[];
  scheduledAt?: Date;
  status: 'draft' | 'scheduled' | 'published';
}

interface UpdatePostRequest extends Partial<CreatePostRequest> {}

export function usePost(botId?: string) {
  const [posts, setPosts] = useState<IPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPosts = useCallback(async () => {
    if (!botId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const userPosts = await postsApi.getAll(botId);
      setPosts(
        userPosts.slice().sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load posts';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [botId]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const createPost = useCallback(async (request: CreatePostRequest) => {
    setLoading(true);
    setError(null);
    
    try {
      const newPost = await postsApi.create(request);
      setPosts(prev => [newPost, ...prev]);
      return newPost;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create post';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updatePost = useCallback(async (id: string, request: UpdatePostRequest) => {
    setLoading(true);
    setError(null);
    
    try {
      const updatedPost = await postsApi.update(id, request);
      setPosts(prev => prev.map(post => 
        post._id === id ? updatedPost : post
      ));
      return updatedPost;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update post';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deletePost = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    
    try {
      await postsApi.delete(id);
      setPosts(prev => prev.filter(post => post._id !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete post';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const schedulePost = useCallback(async (id: string, scheduledAt: Date) => {
    setLoading(true);
    setError(null);
    
    try {
      const scheduledPost = await postsApi.schedule(id, scheduledAt);
      setPosts(prev => prev.map(post => 
        post._id === id ? scheduledPost : post
      ));
      return scheduledPost;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to schedule post';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const publishPost = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const publishedPost = await postsApi.publish(id);
      setPosts(prev => prev.map(post => 
        post._id === id ? publishedPost : post
      ));
      return publishedPost;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to publish post';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    posts,
    loading,
    error,
    createPost,
    updatePost,
    deletePost,
    schedulePost,
    publishPost,
    refetch: loadPosts,
  };
}