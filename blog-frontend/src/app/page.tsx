'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useAppSelector, useAppDispatch } from '@/hooks/redux';
import { setPosts, setLoading, setError } from '@/store/postsSlice';
import { postsService } from '@/utils/postsService';
import toast from 'react-hot-toast';

export default function Home() {
  const { posts, pagination, loading } = useAppSelector((state) => state.posts);
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async (page = 1) => {
    try {
      dispatch(setLoading(true));
      const data = await postsService.getPosts(page);
      dispatch(setPosts(data));
    } catch (error: any) {
      dispatch(setError(error.response?.data?.error || 'Failed to load posts'));
      toast.error('Failed to load posts');
    }
  };

  const handlePageChange = (page: number) => {
    loadPosts(page);
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-pulse text-slate-500">Loading posts...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Latest Posts</h1>
          <p className="text-slate-600">Discover stories, thinking, and expertise from writers on any topic.</p>
        </div>
        {isAuthenticated && (
          <Link
            href="/posts/create"
            className="inline-flex items-center px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-lg transition-colors duration-200 shadow-sm"
          >
            Write Story
          </Link>
        )}
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-20">
          <div className="max-w-md mx-auto">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">No posts yet</h3>
            <p className="text-slate-600 mb-6">Be the first to share your story with the community.</p>
            {isAuthenticated && (
              <Link
                href="/posts/create"
                className="inline-flex items-center px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-lg transition-colors duration-200"
              >
                Write First Post
              </Link>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-8 md:gap-12">
            {posts.map((post) => (
              <article
                key={post.id}
                className="group cursor-pointer"
              >
                <Link href={`/posts/${post.id}`} className="block">
                  <div className="pb-8 border-b border-slate-200 hover:border-slate-300 transition-colors duration-200">
                    <div className="flex items-center text-sm text-slate-500 mb-4">
                      <span className="font-medium text-slate-700">{post.author}</span>
                      <span className="mx-2">·</span>
                      <span>{new Date(post.created_at).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric',
                        year: 'numeric'
                      })}</span>
                    </div>
                    
                    <h2 className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-slate-700 transition-colors duration-200 leading-tight">
                      {post.title}
                    </h2>
                    
                    <p className="text-slate-600 text-lg leading-relaxed line-clamp-3">
                      {post.content.substring(0, 280)}
                      {post.content.length > 280 && '...'}
                    </p>
                    
                    <div className="mt-4 flex items-center text-sm text-slate-500">
                      <span>{Math.ceil(post.content.length / 1000)} min read</span>
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </div>

          {pagination && pagination.total_pages > 1 && (
            <div className="flex justify-center items-center mt-16 space-x-4">
              {pagination.has_previous && (
                <button
                  onClick={() => handlePageChange(pagination.current_page - 1)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors duration-200"
                >
                  Previous
                </button>
              )}
              
              <span className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg">
                {pagination.current_page} of {pagination.total_pages}
              </span>
              
              {pagination.has_next && (
                <button
                  onClick={() => handlePageChange(pagination.current_page + 1)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors duration-200"
                >
                  Next
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}