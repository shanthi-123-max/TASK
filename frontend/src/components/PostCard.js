import React, { useState } from 'react';
import {
  Card, CardContent, CardActions, Box, Typography,
  Avatar, IconButton, Collapse, Chip, Tooltip, Divider
} from '@mui/material';
import {
  Favorite, FavoriteBorder,
  ChatBubbleOutline, ChatBubble, MoreHoriz
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import CommentSection from './CommentSection';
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

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const PostCard = ({ post: initialPost }) => {
  const { user, isAuthenticated } = useAuth();
  const [post, setPost] = useState(initialPost);
  const [showComments, setShowComments] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);

  const isLiked = post.likes?.some(l => l.userId === user?._id);
  const likeCount = post.likes?.length || 0;
  const commentCount = post.comments?.length || 0;
  const initials = post.author?.username?.slice(0, 2).toUpperCase() || '??';

  const handleLike = async () => {
    if (!isAuthenticated || likeLoading) return;
    setLikeLoading(true);

    // Optimistic UI
    const wasLiked = isLiked;
    setPost(prev => ({
      ...prev,
      likes: wasLiked
        ? prev.likes.filter(l => l.userId !== user._id)
        : [...prev.likes, { userId: user._id, username: user.username }]
    }));

    try {
      const res = await api.put(`/posts/${post._id}/like`);
      setPost(prev => ({ ...prev, likes: res.data.likes }));
    } catch (err) {
      // Revert
      setPost(prev => ({
        ...prev,
        likes: wasLiked
          ? [...prev.likes, { userId: user._id, username: user.username }]
          : prev.likes.filter(l => l.userId !== user._id)
      }));
    } finally {
      setLikeLoading(false);
    }
  };

  const handleCommentsUpdate = (newCount) => {
    setPost(prev => ({ ...prev, comments: Array(newCount).fill({}) }));
  };

  const imageUrl = post.imageUrl
    ? (post.imageUrl.startsWith('http') ? post.imageUrl : `${API_URL}${post.imageUrl}`)
    : null;

  return (
    <Card
      elevation={0}
      sx={{
        mb: 1.5, border: '1px solid #E8ECF0',
        borderRadius: 3, overflow: 'hidden',
        transition: 'box-shadow 0.2s',
        '&:hover': { boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }
      }}
    >
      <CardContent sx={{ pb: 0 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 1.5 }}>
          <Avatar
            sx={{
              bgcolor: getAvatarColor(post.author?.username),
              width: 42, height: 42, fontSize: '0.85rem',
              fontWeight: 700, mr: 1.5, flexShrink: 0
            }}
          >
            {initials}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body1" fontWeight={700} sx={{ fontSize: '0.95rem' }}>
                @{post.author?.username}
              </Typography>
              <Chip
                label="Post & Earn"
                size="small"
                sx={{
                  height: 18, fontSize: '0.6rem', fontWeight: 600,
                  bgcolor: '#FFF8E1', color: '#F57F17',
                  border: '1px solid #FFE082'
                }}
              />
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
              {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
            </Typography>
          </Box>
          <IconButton size="small" sx={{ color: 'text.secondary' }}>
            <MoreHoriz fontSize="small" />
          </IconButton>
        </Box>

        {/* Text content */}
        {post.text && (
          <Typography
            variant="body2"
            sx={{
              mb: 1.5, lineHeight: 1.6, fontSize: '0.9rem',
              whiteSpace: 'pre-wrap', wordBreak: 'break-word'
            }}
          >
            {post.text}
          </Typography>
        )}
      </CardContent>

      {/* Image */}
      {imageUrl && (
        <Box
          component="img"
          src={imageUrl}
          alt="Post image"
          sx={{
            width: '100%', maxHeight: 400,
            objectFit: 'cover', display: 'block'
          }}
        />
      )}

      {/* Actions */}
      <CardActions sx={{ px: 2, py: 1, gap: 1 }}>
        {/* Like button */}
        <Tooltip title={isAuthenticated ? (isLiked ? 'Unlike' : 'Like') : 'Login to like'}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <IconButton
              size="small"
              onClick={handleLike}
              disabled={!isAuthenticated}
              sx={{
                color: isLiked ? '#E53935' : 'text.secondary',
                transition: 'transform 0.15s, color 0.15s',
                '&:active': { transform: 'scale(0.85)' }
              }}
            >
              {isLiked
                ? <Favorite sx={{ fontSize: 22 }} />
                : <FavoriteBorder sx={{ fontSize: 22 }} />
              }
            </IconButton>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem', minWidth: 16 }}>
              {likeCount}
            </Typography>
          </Box>
        </Tooltip>

        {/* Comment button */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <IconButton
            size="small"
            onClick={() => setShowComments(!showComments)}
            sx={{ color: showComments ? '#1565C0' : 'text.secondary' }}
          >
            {showComments
              ? <ChatBubble sx={{ fontSize: 20 }} />
              : <ChatBubbleOutline sx={{ fontSize: 20 }} />
            }
          </IconButton>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem', minWidth: 16 }}>
            {commentCount}
          </Typography>
        </Box>

        {/* Likes summary */}
        {likeCount > 0 && (
          <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto', fontSize: '0.75rem' }}>
            {likeCount === 1
              ? `${post.likes[0].username} liked this`
              : `${post.likes[0].username} and ${likeCount - 1} others`
            }
          </Typography>
        )}
      </CardActions>

      {/* Comments */}
      <Collapse in={showComments}>
        <Divider />
        <Box sx={{ px: 2, py: 1.5 }}>
          <CommentSection
            postId={post._id}
            comments={post.comments || []}
            onCommentsUpdate={handleCommentsUpdate}
          />
        </Box>
      </Collapse>
    </Card>
  );
};

export default PostCard;
