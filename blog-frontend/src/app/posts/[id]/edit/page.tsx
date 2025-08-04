'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import Link from 'next/link';
import { useAppSelector, useAppDispatch } from '@/hooks/redux';
import { setCurrentPost, updatePost, setLoading } from '@/store/postsSlice';
import { postsService, UpdatePostData } from '@/utils/postsService';
import ProtectedRoute from '@/components/ProtectedRoute';
import toast from 'react-hot-toast';

export default function EditPost() {
  const { id } = useParams();
  const { currentPost, loading } = useAppSelector((state) => state.posts);
  const { user } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [submitLoading, setSubmitLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm<UpdatePostData>();

  const content = watch('content', '');
  const readTime = Math.ceil(content.length / 1000);

  useEffect(() => {
    if (id) {
      loadPost(Number(id));
    }
  }, [id]);

  useEffect(() => {
    if (currentPost) {
      if (user?.username !== currentPost.author) {
        toast.error('You can only edit your own posts');
        router.push(`/posts/${currentPost.id}`);
        return;
      }

      setValue('title', currentPost.title);
      setValue('content', currentPost.content);
    }
  }, [currentPost, user, setValue, router]);

  const loadPost = async (postId: number) => {
    try {
      dispatch(setLoading(true));
      const post = await postsService.getPost(postId);
      dispatch(setCurrentPost(post));
    } catch (error: any) {
      toast.error('Failed to load post');
      router.push('/');
    }
  };

  const onSubmit = async (data: UpdatePostData) => {
    if (!currentPost) return;

    try {
      setSubmitLoading(true);
      const updatedPost = await postsService.updatePost(currentPost.id, data);
      dispatch(updatePost(updatedPost));
      toast.success('Post updated successfully!');
      router.push(`/posts/${currentPost.id}`);
    } catch (error: any) {
      setSubmitLoading(false);
      const message = error.response?.data?.error || error.response?.data?.errors || 'Failed to update post';
      
      if (typeof message === 'object') {
        Object.values(message).forEach((err: any) => {
          toast.error(err);
        });
      } else {
        toast.error(message);
      }
    }
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="flex items-center justify-center min-h-[500px]">
            <div className="animate-pulse text-slate-500">Loading story...</div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (!currentPost) {
    return (
      <ProtectedRoute>
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="text-center py-20">
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Story not found</h3>
            <p className="text-slate-600">The story you're trying to edit doesn't exist.</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-8">
          <Link 
            href={`/posts/${currentPost.id}`} 
            className="inline-flex items-center text-slate-600 hover:text-slate-900 transition-colors duration-200"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to story
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-8 py-6 border-b border-slate-200">
            <h1 className="text-2xl font-bold text-slate-900">Edit story</h1>
            <p className="text-slate-600 mt-1">Make changes to your published story</p>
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
                  placeholder="Story title..."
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
                  placeholder="Tell your story..."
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
                href={`/posts/${currentPost.id}`}
                className="px-6 py-2 text-slate-600 hover:text-slate-900 font-medium transition-colors duration-200"
              >
                Cancel
              </Link>
              
              <div className="flex items-center space-x-4">
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="px-8 py-3 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
                >
                  {submitLoading ? 'Updating...' : 'Update Story'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </ProtectedRoute>
  );
}