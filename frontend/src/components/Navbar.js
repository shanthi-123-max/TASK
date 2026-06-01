import React, { useState } from 'react';
import {
  AppBar, Toolbar, Typography, IconButton, Avatar, Box,
  Menu, MenuItem, Chip, Tooltip
} from '@mui/material';
import { Logout, Home, People, EmojiEvents, Chat } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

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

function getInitials(username) {
  return username ? username.slice(0, 2).toUpperCase() : '??';
}

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleLogout = () => {
    setAnchorEl(null);
    logout();
    navigate('/login');
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        background: '#1565C0',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        zIndex: 1200
      }}
    >
      <Toolbar sx={{ px: { xs: 2, sm: 3 }, minHeight: '60px !important' }}>
        {/* Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
          <Box
            sx={{
              width: 32, height: 32,
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '8px',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
          >
            <People sx={{ fontSize: 18, color: '#fff' }} />
          </Box>
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, color: '#fff', fontSize: '1.1rem', letterSpacing: 0.5 }}
          >
            SocialApp
          </Typography>
        </Box>

        {/* Points chip */}
        <Chip
          label="50 ⭐"
          size="small"
          sx={{
            background: 'rgba(255,255,255,0.15)',
            color: '#fff',
            fontWeight: 600,
            fontSize: '0.75rem',
            mr: 2,
            border: '1px solid rgba(255,255,255,0.3)'
          }}
        />

        {/* User avatar */}
        <Tooltip title={user?.username || 'User'}>
          <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ p: 0.5 }}>
            <Avatar
              sx={{
                width: 34, height: 34,
                bgcolor: getAvatarColor(user?.username || ''),
                fontSize: '0.75rem',
                fontWeight: 700,
                border: '2px solid rgba(255,255,255,0.5)'
              }}
            >
              {getInitials(user?.username || '')}
            </Avatar>
          </IconButton>
        </Tooltip>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          PaperProps={{ sx: { mt: 1, borderRadius: 2, minWidth: 180 } }}
        >
          <MenuItem disabled sx={{ opacity: 1 }}>
            <Box>
              <Typography variant="body2" fontWeight={700}>{user?.username}</Typography>
              <Typography variant="caption" color="text.secondary">{user?.email}</Typography>
            </Box>
          </MenuItem>
          <MenuItem onClick={handleLogout} sx={{ color: 'error.main', gap: 1 }}>
            <Logout fontSize="small" /> Logout
          </MenuItem>
        </Menu>
      </Toolbar>

      {/* Bottom nav for mobile feel */}
      <Box
        sx={{
          display: 'flex',
          background: 'rgba(0,0,0,0.15)',
          borderTop: '1px solid rgba(255,255,255,0.1)'
        }}
      >
        {[
          { label: 'Home', icon: <Home sx={{ fontSize: 20 }} />, path: '/feed' },
          { label: 'Social', icon: <People sx={{ fontSize: 20 }} />, path: '/feed' },
          { label: 'Leader Board', icon: <EmojiEvents sx={{ fontSize: 20 }} />, path: '/feed' },
          { label: 'Chat', icon: <Chat sx={{ fontSize: 20 }} />, path: '/feed' },
        ].map((item) => (
          <Box
            key={item.label}
            onClick={() => navigate(item.path)}
            sx={{
              flex: 1,
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              py: 0.75, gap: 0.25, cursor: 'pointer',
              borderBottom: location.pathname === item.path && item.label === 'Social'
                ? '2px solid #fff' : '2px solid transparent',
              opacity: item.label === 'Social' ? 1 : 0.7,
              transition: 'opacity 0.2s',
              '&:hover': { opacity: 1 }
            }}
          >
            {item.icon}
            <Typography sx={{ fontSize: '0.6rem', color: '#fff', fontWeight: 500 }}>
              {item.label}
            </Typography>
          </Box>
        ))}
      </Box>
    </AppBar>
  );
};

export default Navbar;
