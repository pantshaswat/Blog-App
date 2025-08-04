'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAppSelector, useAppDispatch } from '@/hooks/redux';
import { setCurrentPost, setLoading, removePost } from '@/store/postsSlice';
import { postsService } from '@/utils/postsService';
import toast from 'react-hot-toast';

export default function PostDetail() {
  const { id } = useParams();
  const { currentPost, loading } = useAppSelector((state) => state.posts);
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (id) {
      loadPost(Number(id));
    }
  }, [id]);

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

  const handleDelete = async () => {
    if (!currentPost || !window.confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      setDeleteLoading(true);
      await postsService.deletePost(currentPost.id);
      dispatch(removePost(currentPost.id));
      toast.success('Post deleted successfully');
      router.push('/');
    } catch (error: any) {
      setDeleteLoading(false);
      toast.error('Failed to delete post');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="flex items-center justify-center min-h-[500px]">
          <div className="animate-pulse text-slate-500">Loading story...</div>
        </div>
      </div>
    );
  }

  if (!currentPost) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center py-20">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-slate-900 mb-2">Story not found</h3>
          <p className="text-slate-600 mb-6">The story you're looking for doesn't exist or has been removed.</p>
          <Link
            href="/"
            className="inline-flex items-center px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-lg transition-colors duration-200"
          >
            Back to stories
          </Link>
        </div>
      </div>
    );
  }

  const isAuthor = isAuthenticated && user?.username === currentPost.author;
  const readTime = Math.ceil(currentPost.content.length / 1000);

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="mb-8">
        <Link href="/" className="inline-flex items-center text-slate-600 hover:text-slate-900 transition-colors duration-200">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to stories
        </Link>
      </div>

      <article className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-8 py-8">
          <header className="mb-8">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <h1 className="text-4xl font-bold text-slate-900 leading-tight mb-4">
                  {currentPost.title}
                </h1>
                
                <div className="flex items-center text-slate-600 space-x-4">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center mr-3">
                      <span className="text-sm font-medium text-slate-700">
                        {currentPost.author.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{currentPost.author}</p>
                      <div className="flex items-center text-sm text-slate-500 space-x-2">
                        <span>{new Date(currentPost.created_at).toLocaleDateString('en-US', { 
                          month: 'long', 
                          day: 'numeric',
                          year: 'numeric'
                        })}</span>
                        <span>·</span>
                        <span>{readTime} min read</span>
                        {currentPost.updated_at !== currentPost.created_at && (
                          <>
                            <span>·</span>
                            <span>Updated {new Date(currentPost.updated_at).toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric'
                            })}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {isAuthor && (
                <div className="flex items-center space-x-3 ml-6">
                  <Link
                    href={`/posts/${currentPost.id}/edit`}
                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors duration-200"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit
                  </Link>
                  <button
                    onClick={handleDelete}
                    disabled={deleteLoading}
                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors duration-200 disabled:opacity-50"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    {deleteLoading ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              )}
            </div>
          </header>

          <div className="prose prose-lg max-w-none prose-slate">
            <div className="text-slate-800 leading-relaxed whitespace-pre-wrap text-lg">
              {currentPost.content}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}