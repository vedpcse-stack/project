import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box,
  TextField,
  Button,
  Alert,
  Typography,
  CircularProgress,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Collapse
} from '@mui/material';
import { useAuth } from '../hooks/useAuth';
import AuthLayout from '../layouts/AuthLayout';

const Signup = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();

  // Core user fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Vendor'); // Defaults to Vendor

  // Vendor profile fields
  const [vendorName, setVendorName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!name || !email || !password || !role) {
      setError('Please fill in all basic fields');
      return;
    }

    if (role === 'Vendor') {
      if (!vendorName || !gstNumber || !phone || !address || !category) {
        setError('Please fill in all vendor profile details');
        return;
      }
    }

    setLoading(true);
    setError('');

    const payload = {
      name,
      email,
      password,
      role,
      vendorDetails: role === 'Vendor' ? {
        name: vendorName,
        gstNumber,
        email,
        phone,
        address,
        category
      } : null
    };

    try {
      await signup(payload);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please verify your inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Register an Account">
      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}
      <Box component="form" onSubmit={handleSubmit} noValidate>
        
        {/* Core fields */}
        <TextField
          margin="dense"
          required
          fullWidth
          label="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={loading}
          sx={{ mb: 1 }}
        />
        <TextField
          margin="dense"
          required
          fullWidth
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
          sx={{ mb: 1 }}
        />
        <TextField
          margin="dense"
          required
          fullWidth
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
          sx={{ mb: 1.5 }}
        />

        <FormControl fullWidth margin="dense" sx={{ mb: 1.5 }}>
          <InputLabel id="role-select-label">Account Role</InputLabel>
          <Select
            labelId="role-select-label"
            id="role-select"
            value={role}
            label="Account Role"
            onChange={(e) => setRole(e.target.value)}
            disabled={loading}
          >
            <MenuItem value="Vendor">Vendor</MenuItem>
            <MenuItem value="Procurement Officer">Procurement Officer</MenuItem>
            <MenuItem value="Manager">Manager</MenuItem>
          </Select>
        </FormControl>

        {/* Dynamic Vendor Form Fields */}
        <Collapse in={role === 'Vendor'}>
          <Box sx={{ p: 2, mb: 2, border: '1px dashed #D6BCFA', borderRadius: 2, bgcolor: 'rgba(107, 70, 193, 0.02)' }}>
            <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main', mb: 1.5 }}>
              Vendor Registration details
            </Typography>
            <TextField
              margin="dense"
              required={role === 'Vendor'}
              fullWidth
              label="Company / Vendor Name"
              value={vendorName}
              onChange={(e) => setVendorName(e.target.value)}
              disabled={loading}
              sx={{ mb: 1 }}
            />
            <TextField
              margin="dense"
              required={role === 'Vendor'}
              fullWidth
              label="GST Number"
              placeholder="e.g. 27AAAAA1111A1Z1"
              value={gstNumber}
              onChange={(e) => setGstNumber(e.target.value)}
              disabled={loading}
              sx={{ mb: 1 }}
            />
            <TextField
              margin="dense"
              required={role === 'Vendor'}
              fullWidth
              label="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={loading}
              sx={{ mb: 1 }}
            />
            <TextField
              margin="dense"
              required={role === 'Vendor'}
              fullWidth
              label="Company Address"
              multiline
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              disabled={loading}
              sx={{ mb: 1 }}
            />
            <TextField
              margin="dense"
              required={role === 'Vendor'}
              fullWidth
              label="Category"
              placeholder="e.g. IT, Stationers, Logistics"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={loading}
            />
          </Box>
        </Collapse>

        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={loading}
          sx={{ py: 1.5, mb: 3, mt: 1 }}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : 'Register'}
        </Button>
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <Typography variant="body2" component={Link} to="/login" sx={{ color: 'primary.main', textDecoration: 'none', fontWeight: 600 }}>
            Already have an account? Sign In
          </Typography>
        </Box>
      </Box>
    </AuthLayout>
  );
};

export default Signup;
