import React, { useState, useRef } from 'react';
import {
  Box, Card, CardContent, TextField, Button, Avatar,
  IconButton, Tooltip, Typography, CircularProgress,
  Chip, Collapse
} from '@mui/material';
import { PhotoCamera, Close, Send } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const AVATAR_COLORS = [
  '#1565C0', '#6A1B9A', '#00695C', '#BF360C',
  '#4527A0', '#283593', '#1B5E20', '#E65100'
];

function getAvatarColor(username) {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

const CreatePost = ({ onPostCreated }) => {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [focused, setFocused] = useState(false);
  const fileRef = useRef();

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be under 5MB.');
      return;
    }
    setImage(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImage(null);
    setImagePreview(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!text.trim() && !image) return;
    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      if (text.trim()) formData.append('text', text.trim());
      if (image) formData.append('image', image);

      const res = await api.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setText('');
      setImage(null);
      setImagePreview(null);
      setFocused(false);
      if (fileRef.current) fileRef.current.value = '';
      onPostCreated(res.data.post);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post.');
    } finally {
      setLoading(false);
    }
  };

  const canPost = (text.trim() || image) && !loading;
  const initials = user?.username?.slice(0, 2).toUpperCase() || '??';

  return (
    <Card
      elevation={0}
      sx={{
        mb: 2, border: '1px solid',
        borderColor: focused ? 'primary.main' : '#E0E0E0',
        borderRadius: 3,
        transition: 'border-color 0.2s',
        overflow: 'visible'
      }}
    >
      <CardContent sx={{ pb: '12px !important' }}>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
          <Avatar
            sx={{
              bgcolor: getAvatarColor(user?.username || ''),
              width: 38, height: 38, fontSize: '0.8rem', fontWeight: 700, flexShrink: 0
            }}
          >
            {initials}
          </Avatar>

          <Box sx={{ flex: 1 }}>
            <TextField
              fullWidth
              multiline
              minRows={2}
              maxRows={6}
              placeholder="What's on your mind?"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onFocus={() => setFocused(true)}
              variant="standard"
              InputProps={{ disableUnderline: true }}
              sx={{
                '& textarea': { fontSize: '0.95rem', lineHeight: 1.5 }
              }}
            />

            {/* Image preview */}
            {imagePreview && (
              <Box sx={{ position: 'relative', mt: 1.5, display: 'inline-block' }}>
                <Box
                  component="img"
                  src={imagePreview}
                  alt="Preview"
                  sx={{
                    maxHeight: 200, maxWidth: '100%',
                    borderRadius: 2, border: '1px solid #E0E0E0',
                    display: 'block'
                  }}
                />
                <IconButton
                  size="small"
                  onClick={handleRemoveImage}
                  sx={{
                    position: 'absolute', top: -8, right: -8,
                    bgcolor: '#fff', border: '1px solid #E0E0E0',
                    width: 22, height: 22,
                    '&:hover': { bgcolor: '#f5f5f5' }
                  }}
                >
                  <Close sx={{ fontSize: 14 }} />
                </IconButton>
              </Box>
            )}

            {error && (
              <Typography color="error" variant="caption" sx={{ display: 'block', mt: 0.5 }}>
                {error}
              </Typography>
            )}

            <Box
              sx={{
                display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', mt: 1.5,
                pt: 1.5, borderTop: '1px solid #F0F0F0'
              }}
            >
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  ref={fileRef}
                  onChange={handleImageSelect}
                />
                <Tooltip title="Add Photo">
                  <IconButton
                    size="small"
                    onClick={() => fileRef.current?.click()}
                    sx={{ color: '#1565C0' }}
                  >
                    <PhotoCamera fontSize="small" />
                  </IconButton>
                </Tooltip>
                {image && (
                  <Chip
                    label="1 photo"
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ height: 24, fontSize: '0.7rem' }}
                  />
                )}
              </Box>

              <Button
                variant="contained"
                size="small"
                disabled={!canPost}
                onClick={handleSubmit}
                endIcon={loading ? <CircularProgress size={14} color="inherit" /> : <Send sx={{ fontSize: 16 }} />}
                sx={{
                  borderRadius: 5, px: 2.5, py: 0.75,
                  fontSize: '0.8rem', fontWeight: 600,
                  textTransform: 'none',
                  bgcolor: canPost ? '#1565C0' : undefined,
                  boxShadow: 'none',
                  '&:hover': { boxShadow: 'none', bgcolor: '#0D47A1' }
                }}
              >
                Post
              </Button>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default CreatePost;
