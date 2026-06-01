import React, { useState } from 'react';
import {
  Box, Card, CardContent, TextField, Button,
  Typography, Alert, CircularProgress, Link, InputAdornment, IconButton
} from '@mui/material';
import { Visibility, VisibilityOff, People } from '@mui/icons-material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      login(res.data.user, res.data.token);
      navigate('/feed');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#F0F4FF',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        px: 2, py: 4,
        background: 'linear-gradient(135deg, #E3F2FD 0%, #F3E5F5 100%)'
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 400 }}>
        {/* Logo */}
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Box
            sx={{
              width: 64, height: 64, borderRadius: 3,
              bgcolor: '#1565C0', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 12px'
            }}
          >
            <People sx={{ color: '#fff', fontSize: 36 }} />
          </Box>
          <Typography variant="h5" fontWeight={800} color="#1565C0">
            SocialApp
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Connect, Post & Earn Points Daily
          </Typography>
        </Box>

        <Card elevation={0} sx={{ border: '1px solid #E0E0E0', borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 2.5 }}>
              Welcome back 👋
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                label="Email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                fullWidth
                size="small"
                autoComplete="email"
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />

              <TextField
                label="Password"
                name="password"
                type={showPw ? 'text' : 'password'}
                value={form.password}
                onChange={handleChange}
                fullWidth
                size="small"
                autoComplete="current-password"
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setShowPw(!showPw)}>
                        {showPw ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />

              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={loading}
                sx={{
                  py: 1.25, borderRadius: 2, fontWeight: 700,
                  fontSize: '0.95rem', textTransform: 'none',
                  bgcolor: '#1565C0', boxShadow: 'none',
                  '&:hover': { bgcolor: '#0D47A1', boxShadow: 'none' }
                }}
              >
                {loading ? <CircularProgress size={20} color="inherit" /> : 'Log In'}
              </Button>
            </Box>

            <Typography variant="body2" textAlign="center" sx={{ mt: 2 }} color="text.secondary">
              New here?{' '}
              <Link component={RouterLink} to="/signup" fontWeight={700} color="primary">
                Create an account
              </Link>
            </Typography>

            {/* Demo credentials */}
            <Box
              sx={{
                mt: 2.5, p: 1.5, bgcolor: '#F5F7FA',
                borderRadius: 2, border: '1px solid #E8ECF0'
              }}
            >
              <Typography variant="caption" color="text.secondary" display="block" fontWeight={600}>
                Demo credentials:
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                Email: demo@taskplanet.com
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                Password: password123
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default Login;
