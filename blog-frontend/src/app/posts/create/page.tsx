'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import Link from 'next/link';
import { useAppDispatch } from '@/hooks/redux';
import { addPost } from '@/store/postsSlice';
import { postsService, CreatePostData } from '@/utils/postsService';
import ProtectedRoute from '@/components/ProtectedRoute';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function CreatePost() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm<CreatePostData>();

  const content = watch('content', '');
  const readTime = Math.ceil(content.length / 1000);

  const onSubmit = async (data: CreatePostData) => {
    try {
      setLoading(true);
      const post = await postsService.createPost(data);
      dispatch(addPost(post));
      toast.success('Post created successfully!');
      router.push(`/posts/${post.id}`);
    } catch (error: any) {
      setLoading(false);
      const message = error.response?.data?.error || error.response?.data?.errors || 'Failed to create post';
      
      if (typeof message === 'object') {
        Object.values(message).forEach((err: any) => {
          toast.error(err);
        });
      } else {
        toast.error(message);
      }
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center text-slate-600 hover:text-slate-900 transition-colors duration-200">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to posts
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-8 py-6 border-b border-slate-200">
            <h1 className="text-2xl font-bold text-slate-900">Write a new story</h1>
            <p className="text-slate-600 mt-1">Share your thoughts with the community</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-8">
            <div className="space-y-8">
              <div>
                <input
                  {...register('title', { 
                    required: 'Title is required',
                    minLength: { value: 3, message: 'Title must be at least 3 characters' },
                    maxLength: { value: 200, message: 'Title must not exceed 200 characters' }
                  })}
                  type="text"
                  className="w-full text-3xl font-bold placeholder-slate-400 border-none focus:outline-none focus:ring-0 text-slate-900 p-0 resize-none"
                  placeholder="Tell your story..."
                />
                {errors.title && (
                  <p className="mt-2 text-sm text-red-600">{errors.title.message}</p>
                )}
              </div>

              <div>
                <textarea
                  {...register('content', { 
                    required: 'Content is required',
                    minLength: { value: 10, message: 'Content must be at least 10 characters' }
                  })}
                  rows={20}
                  className="w-full text-lg placeholder-slate-400 border-none focus:outline-none focus:ring-0 text-slate-900 p-0 resize-none leading-relaxed"
                  placeholder="Write your story here..."
                />
                {errors.content && (
                  <p className="mt-2 text-sm text-red-600">{errors.content.message}</p>
                )}
                
                {content && (
                  <div className="mt-4 text-sm text-slate-500">
                    {content.length} characters · {readTime} min read
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-8 border-t border-slate-200 mt-8">
              <Link
                href="/"
                className="px-6 py-2 text-slate-600 hover:text-slate-900 font-medium transition-colors duration-200"
              >
                Cancel
              </Link>
              
              <div className="flex items-center space-x-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-3 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
                >
                  {loading ? 'Publishing...' : 'Publish'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </ProtectedRoute>
  );
}