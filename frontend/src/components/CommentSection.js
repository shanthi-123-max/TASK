import React, { useState } from 'react';
import {
  Box, Typography, Avatar, TextField, IconButton,
  Divider, CircularProgress
} from '@mui/material';
import { Send } from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const AVATAR_COLORS = [
  '#1565C0', '#6A1B9A', '#00695C', '#BF360C',
  '#4527A0', '#283593', '#1B5E20', '#E65100'
];

function getAvatarColor(username) {
  let hash = 0;
  for (let i = 0; i < (username || '').length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

const CommentSection = ({ postId, comments: initialComments, onCommentsUpdate }) => {
  const { isAuthenticated, user } = useAuth();
  const [comments, setComments] = useState(initialComments || []);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!newComment.trim() || loading) return;
    setLoading(true);

    // Optimistic UI update
    const optimisticComment = {
      _id: `temp-${Date.now()}`,
      userId: user._id,
      username: user.username,
      text: newComment.trim(),
      createdAt: new Date()
    };
    const updated = [...comments, optimisticComment];
    setComments(updated);
    setNewComment('');
    onCommentsUpdate?.(updated.length);

    try {
      const res = await api.post(`/posts/${postId}/comment`, { text: newComment.trim() });
      setComments(res.data.comments);
      onCommentsUpdate?.(res.data.comments.length);
    } catch (err) {
      // Revert on error
      setComments(comments);
      onCommentsUpdate?.(comments.length);
      console.error('Comment error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ pt: 1 }}>
      {comments.length > 0 && <Divider sx={{ mb: 1.5 }} />}

      {/* Existing comments */}
      {comments.map((comment, idx) => (
        <Box key={comment._id || idx} sx={{ display: 'flex', gap: 1, mb: 1.5 }}>
          <Avatar
            sx={{
              width: 28, height: 28, fontSize: '0.65rem', fontWeight: 700,
              bgcolor: getAvatarColor(comment.username), flexShrink: 0
            }}
          >
            {comment.username?.slice(0, 2).toUpperCase()}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Box
              sx={{
                bgcolor: '#F5F7FA', borderRadius: '0 12px 12px 12px',
                px: 1.5, py: 0.75
              }}
            >
              <Typography variant="caption" fontWeight={700} color="text.primary">
                {comment.username}
              </Typography>
              <Typography variant="body2" sx={{ fontSize: '0.85rem', lineHeight: 1.4, mt: 0.25 }}>
                {comment.text}
              </Typography>
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ ml: 1, fontSize: '0.7rem' }}>
              {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
            </Typography>
          </Box>
        </Box>
      ))}

      {/* Add comment input */}
      {isAuthenticated && (
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mt: 1 }}>
          <Avatar
            sx={{
              width: 28, height: 28, fontSize: '0.65rem', fontWeight: 700,
              bgcolor: getAvatarColor(user?.username || ''), flexShrink: 0
            }}
          >
            {user?.username?.slice(0, 2).toUpperCase()}
          </Avatar>
          <TextField
            fullWidth
            size="small"
            placeholder="Write a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 5, fontSize: '0.85rem',
                bgcolor: '#F5F7FA',
                '& fieldset': { borderColor: 'transparent' },
                '&:hover fieldset': { borderColor: '#E0E0E0' },
                '&.Mui-focused fieldset': { borderColor: '#1565C0' }
              }
            }}
          />
          <IconButton
            size="small"
            onClick={handleSubmit}
            disabled={!newComment.trim() || loading}
            sx={{
              bgcolor: newComment.trim() ? '#1565C0' : '#E0E0E0',
              color: '#fff', width: 32, height: 32,
              '&:hover': { bgcolor: newComment.trim() ? '#0D47A1' : '#E0E0E0' },
              flexShrink: 0
            }}
          >
            {loading ? <CircularProgress size={14} color="inherit" /> : <Send sx={{ fontSize: 16 }} />}
          </IconButton>
        </Box>
      )}
    </Box>
  );
};

export default CommentSection;
