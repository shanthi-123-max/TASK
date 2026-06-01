import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Button, CircularProgress,
  Alert, Snackbar, Chip, Tabs, Tab, Skeleton, Card, CardContent
} from '@mui/material';
import { Refresh, AutoAwesome } from '@mui/icons-material';
import Navbar from '../components/Navbar';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';
import api from '../api/axios';

const TABS = ['All Post', 'For You', 'Most Liked', 'Most Commented'];

const PostSkeleton = () => (
  <Card elevation={0} sx={{ mb: 1.5, border: '1px solid #E8ECF0', borderRadius: 3 }}>
    <CardContent>
      <Box sx={{ display: 'flex', gap: 1.5, mb: 1.5 }}>
        <Skeleton variant="circular" width={42} height={42} />
        <Box sx={{ flex: 1 }}>
          <Skeleton width="30%" height={20} />
          <Skeleton width="20%" height={16} />
        </Box>
      </Box>
      <Skeleton width="90%" height={18} />
      <Skeleton width="75%" height={18} />
      <Skeleton width="50%" height={18} sx={{ mt: 0.5 }} />
      <Box sx={{ display: 'flex', gap: 2, mt: 1.5 }}>
        <Skeleton width={60} height={32} />
        <Skeleton width={60} height={32} />
      </Box>
    </CardContent>
  </Card>
);

const Feed = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [activeTab, setActiveTab] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const fetchPosts = useCallback(async (pageNum = 1, replace = true) => {
    if (replace) setLoading(true);
    else setLoadingMore(true);

    try {
      const res = await api.get(`/posts?page=${pageNum}&limit=10`);
      let fetchedPosts = res.data.posts;

      // Sort based on active tab
      if (activeTab === 2) {
        fetchedPosts = [...fetchedPosts].sort((a, b) => b.likes.length - a.likes.length);
      } else if (activeTab === 3) {
        fetchedPosts = [...fetchedPosts].sort((a, b) => b.comments.length - a.comments.length);
      }

      if (replace) {
        setPosts(fetchedPosts);
      } else {
        setPosts(prev => [...prev, ...fetchedPosts]);
      }
      setTotalPages(res.data.totalPages);
      setPage(pageNum);
    } catch (err) {
      setError('Failed to load posts. Please try again.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchPosts(1, true);
  }, [fetchPosts, activeTab]);

  const handlePostCreated = (newPost) => {
    setPosts(prev => [newPost, ...prev]);
    setSnackbar({ open: true, message: '🎉 Post shared! +10 Points earned!', severity: 'success' });
  };

  const handleLoadMore = () => {
    if (page < totalPages && !loadingMore) {
      fetchPosts(page + 1, false);
    }
  };

  const handleTabChange = (_, newValue) => {
    setActiveTab(newValue);
    setPage(1);
  };

  return (
    <Box sx={{ bgcolor: '#F5F7FA', minHeight: '100vh' }}>
      <Navbar />

      {/* Spacer for fixed navbar (AppBar + tab strip) */}
      <Box sx={{ height: { xs: 108, sm: 108 } }} />

      <Box sx={{ maxWidth: 640, mx: 'auto', px: { xs: 1.5, sm: 2 }, py: 2 }}>

        {/* Live notification banner */}
        <Box
          sx={{
            bgcolor: '#1565C0', color: '#fff', borderRadius: 2,
            px: 2, py: 1, mb: 2, display: 'flex', alignItems: 'center', gap: 1
          }}
        >
          <Box
            sx={{
              width: 8, height: 8, borderRadius: '50%',
              bgcolor: '#FF5252', animation: 'pulse 1.5s infinite',
              '@keyframes pulse': {
                '0%': { opacity: 1 }, '50%': { opacity: 0.3 }, '100%': { opacity: 1 }
              }
            }}
          />
          <Typography variant="caption" fontWeight={600} sx={{ fontSize: '0.8rem' }}>
            LIVE
          </Typography>
          <Typography variant="body2" sx={{ fontSize: '0.82rem' }}>
            🔔 Congratulations! Anurag Kumar received 10 referral points
          </Typography>
        </Box>

        {/* Stats strip */}
        <Box sx={{ display: 'flex', gap: 1.5, mb: 2 }}>
          {[
            { label: 'Wallet', value: '₹0.00', color: '#43A047' },
            { label: 'Points', value: '50 ⭐', color: '#FB8C00' },
            { label: 'Referrals', value: '0', color: '#1565C0' }
          ].map(item => (
            <Box
              key={item.label}
              sx={{
                flex: 1, bgcolor: '#fff', border: '1px solid #E8ECF0',
                borderRadius: 2, p: 1.25, textAlign: 'center'
              }}
            >
              <Typography variant="caption" color="text.secondary" display="block" sx={{ fontSize: '0.7rem' }}>
                {item.label}
              </Typography>
              <Typography variant="body1" fontWeight={700} sx={{ color: item.color, fontSize: '1rem' }}>
                {item.value}
              </Typography>
            </Box>
          ))}
        </Box>

        {/* Create Post */}
        <CreatePost onPostCreated={handlePostCreated} />

        {/* Tab filters */}
        <Box
          sx={{
            bgcolor: '#fff', borderRadius: 2, mb: 1.5,
            border: '1px solid #E8ECF0', overflow: 'hidden'
          }}
        >
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            TabIndicatorProps={{ style: { backgroundColor: '#1565C0' } }}
            sx={{
              minHeight: 42,
              '& .MuiTab-root': {
                minHeight: 42, textTransform: 'none',
                fontSize: '0.8rem', fontWeight: 500, px: 2
              },
              '& .Mui-selected': { color: '#1565C0', fontWeight: 700 }
            }}
          >
            {TABS.map(t => <Tab key={t} label={t} />)}
          </Tabs>
        </Box>

        {/* Error */}
        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2, borderRadius: 2 }}
            action={
              <Button size="small" onClick={() => fetchPosts(1)} startIcon={<Refresh />}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {/* Posts */}
        {loading ? (
          <>
            <PostSkeleton /><PostSkeleton /><PostSkeleton />
          </>
        ) : posts.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 6 }}>
            <AutoAwesome sx={{ fontSize: 48, color: '#BDBDBD', mb: 1 }} />
            <Typography color="text.secondary" variant="body1">
              No posts yet. Be the first to post!
            </Typography>
          </Box>
        ) : (
          posts.map(post => <PostCard key={post._id} post={post} />)
        )}

        {/* Load More */}
        {!loading && page < totalPages && (
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <Button
              variant="outlined"
              onClick={handleLoadMore}
              disabled={loadingMore}
              sx={{
                borderRadius: 5, px: 4, textTransform: 'none',
                borderColor: '#1565C0', color: '#1565C0',
                '&:hover': { bgcolor: '#E3F2FD' }
              }}
            >
              {loadingMore ? <CircularProgress size={18} /> : 'Load More Posts'}
            </Button>
          </Box>
        )}

        {!loading && page >= totalPages && posts.length > 0 && (
          <Typography
            variant="caption" color="text.secondary"
            sx={{ display: 'block', textAlign: 'center', py: 2 }}
          >
            You've seen all posts ✅
          </Typography>
        )}
      </Box>

      {/* Success snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          sx={{ borderRadius: 2, fontWeight: 600 }}
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Feed;
