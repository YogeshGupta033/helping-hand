'use client';

import { useState, useRef } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const postTypes = [
  { id: 'general',   emoji: '📝', label: 'General'       },
  { id: 'help',      emoji: '🆘', label: 'Need Help'     },
  { id: 'donation',  emoji: '💰', label: 'Donation'      },
  { id: 'awareness', emoji: '📢', label: 'Awareness'     },
  { id: 'success',   emoji: '🎉', label: 'Success Story' },
];

export default function CreatePost({ onPostCreated }) {
  const { data: session } = useSession();
  const fileInputRef = useRef(null);

  const [isExpanded, setIsExpanded]   = useState(false);
  const [postText, setPostText]       = useState('');
  const [postType, setPostType]       = useState('general');
  const [loading, setLoading]         = useState(false);
  const [uploading, setUploading]     = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview]   = useState(null);

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  // ─── Handle Image Select ───────────────────
  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB!');
      return;
    }

    setSelectedImage(file);

    // Show preview
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);

    setIsExpanded(true);
  };

  // ─── Upload Image ──────────────────────────
  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('file',   file);
    formData.append('folder', 'helping-hand/posts');

    const response = await axios.post('/api/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return response.data.url;
  };

  // ─── Submit Post ───────────────────────────
  const handleSubmit = async () => {
    if (!postText.trim() && !selectedImage) {
      toast.error('Please write something or add a photo!');
      return;
    }

    setLoading(true);
    try {
      let imageUrl = null;

      // Upload image first if selected
      if (selectedImage) {
        setUploading(true);
        toast.loading('Uploading image...', { id: 'upload' });
        try {
          imageUrl = await uploadImage(selectedImage);
          toast.success('Image uploaded!', { id: 'upload' });
        } catch (err) {
          toast.error('Image upload failed', { id: 'upload' });
          setLoading(false);
          setUploading(false);
          return;
        }
        setUploading(false);
      }

      // Create post
      const response = await axios.post('/api/posts', {
        content: postText.trim() || '📷',
        type:    postType,
        images:  imageUrl ? [imageUrl] : [],
      });

      if (response.data.success) {
        toast.success('Post shared! 🎉');
        setPostText('');
        setPostType('general');
        setSelectedImage(null);
        setImagePreview(null);
        setIsExpanded(false);
        if (onPostCreated) onPostCreated(response.data.post);
      }
    } catch (error) {
      toast.error('Failed to post. Try again!');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsExpanded(false);
    setPostText('');
    setPostType('general');
    setSelectedImage(null);
    setImagePreview(null);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-4">

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        onChange={handleImageSelect}
        className="hidden"
      />

      {/* Top Row */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold flex-shrink-0 shadow-md overflow-hidden">
          {session?.user?.avatar ? (
            <img src={session.user.avatar} alt="" className="w-full h-full object-cover" />
          ) : (
            getInitials(session?.user?.name)
          )}
        </div>
        <button
          onClick={() => setIsExpanded(true)}
          className="flex-1 text-left px-4 py-3 bg-gray-100 rounded-full text-gray-400 text-sm hover:bg-orange-50 hover:text-orange-400 transition-colors cursor-pointer"
        >
          What's on your mind, {session?.user?.name?.split(' ')[0] || 'there'}? 🤝
        </button>
      </div>

      {/* Expanded Form */}
      {isExpanded && (
        <div className="mt-4 space-y-4">

          {/* Post Type Pills */}
          <div className="flex gap-2 flex-wrap">
            {postTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => setPostType(type.id)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer',
                  postType === type.id
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'bg-gray-100 text-gray-600 hover:bg-orange-100'
                )}
              >
                <span>{type.emoji}</span>
                <span>{type.label}</span>
              </button>
            ))}
          </div>

          {/* Image Preview */}
          {imagePreview && (
            <div className="relative rounded-xl overflow-hidden bg-gray-100">
              <img
                src={imagePreview}
                alt="preview"
                className="w-full max-h-64 object-cover"
              />
              <button
                onClick={() => { setSelectedImage(null); setImagePreview(null); }}
                className="absolute top-2 right-2 w-8 h-8 bg-black/60 text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-colors cursor-pointer text-sm"
              >
                ✕
              </button>
              {uploading && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <div className="text-white text-center">
                    <svg className="animate-spin h-8 w-8 mx-auto mb-2" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <p className="text-sm font-medium">Uploading...</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Textarea */}
          <div>
            <textarea
              placeholder="Share your story... Use #hashtags!"
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              rows={4}
              autoFocus={!imagePreview}
              maxLength={1000}
              className="w-full px-4 py-3 bg-gray-50 rounded-xl border-2 border-gray-200 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 focus:bg-white transition-all text-gray-800 placeholder-gray-400 resize-none text-sm"
            />
            <div className="flex justify-between mt-1">
              <p className="text-xs text-gray-400">
                💡 Use #hashtags to reach more people!
              </p>
              <p className={cn(
                'text-xs font-medium',
                postText.length > 900 ? 'text-red-500' : 'text-gray-400'
              )}>
                {postText.length}/1000
              </p>
            </div>
          </div>

          {/* Media & Action Buttons */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-green-600 bg-green-50 hover:bg-green-100 transition-colors text-sm font-semibold cursor-pointer"
              >
                <span>📷</span>
                <span>Photo</span>
              </button>
              <button
                onClick={() => {
                  fileInputRef.current.accept = 'video/*';
                  fileInputRef.current?.click();
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors text-sm font-semibold cursor-pointer"
              >
                <span>🎥</span>
                <span>Video</span>
              </button>
              <button className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-orange-600 bg-orange-50 hover:bg-orange-100 transition-colors text-sm font-semibold cursor-pointer">
                <span>📍</span>
                <span className="hidden sm:block">Location</span>
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleCancel}
                className="px-4 py-2 rounded-xl text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors font-medium text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={(!postText.trim() && !selectedImage) || loading}
                className="px-6 py-2 rounded-xl bg-orange-500 text-white hover:bg-orange-600 transition-colors font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-md flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <span>Posting...</span>
                  </>
                ) : (
                  <span>Post 🚀</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions (collapsed) */}
      {!isExpanded && (
        <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
          <button
            onClick={() => { fileInputRef.current?.click(); }}
            className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-green-600 hover:bg-green-50 transition-colors text-sm font-medium cursor-pointer"
          >
            <span>📷</span>
            <span>Photo/Video</span>
          </button>
          <button
            onClick={() => { setPostType('help'); setIsExpanded(true); }}
            className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-red-500 hover:bg-red-50 transition-colors text-sm font-medium cursor-pointer"
          >
            <span>🆘</span>
            <span>Need Help</span>
          </button>
          <button
            onClick={() => { setPostType('donation'); setIsExpanded(true); }}
            className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-orange-500 hover:bg-orange-50 transition-colors text-sm font-medium cursor-pointer"
          >
            <span>💰</span>
            <span>Donate</span>
          </button>
        </div>
      )}
    </div>
  );
}