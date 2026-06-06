import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  MenuItem,
  Button,
  IconButton,
  Rating,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';

const CATEGORIES = ['IT Solutions', 'Office Supplies', 'Logistics', 'Consulting', 'Raw Materials', 'Maintenance'];
const STATUSES = ['Active', 'Inactive', 'Pending'];

const Vendors = () => {
  const { user } = useAuth();
  
  const [vendors, setVendors] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');

  // Dialog state
  const [openDialog, setOpenDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  
  // Form fields
  const [formData, setFormData] = useState({
    name: '',
    gstNumber: '',
    email: '',
    phone: '',
    address: '',
    category: '',
    status: 'Pending',
    rating: 5
  });

  const [formError, setFormError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const res = await api.get('/vendors', {
        params: {
          search,
          category,
          status,
          page: page + 1,
          limit: rowsPerPage
        }
      });
      setVendors(res.data.items);
      setTotal(res.data.total);
    } catch (err) {
      console.error('Failed to load vendors:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, [page, rowsPerPage, category, status]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    fetchVendors();
  };

  const handleResetFilters = () => {
    setSearch('');
    setCategory('');
    setStatus('');
    setPage(0);
    // Directly invoke because state updates are batch async
    api.get('/vendors', { params: { page: 1, limit: rowsPerPage } })
      .then(res => {
        setVendors(res.data.items);
        setTotal(res.data.total);
      });
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenAdd = () => {
    setEditMode(false);
    setSelectedId(null);
    setFormData({
      name: '',
      gstNumber: '',
      email: '',
      phone: '',
      address: '',
      category: '',
      status: 'Pending',
      rating: 5
    });
    setFormError('');
    setOpenDialog(true);
  };

  const handleOpenEdit = (vendor) => {
    setEditMode(true);
    setSelectedId(vendor._id);
    setFormData({
      name: vendor.name,
      gstNumber: vendor.gstNumber,
      email: vendor.email,
      phone: vendor.phone,
      address: vendor.address,
      category: vendor.category,
      status: vendor.status,
      rating: vendor.rating
    });
    setFormError('');
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormError('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveVendor = async () => {
    const { name, gstNumber, email, phone, address, category } = formData;
    if (!name || !gstNumber || !email || !phone || !address || !category) {
      setFormError('Please fill in all required fields.');
      return;
    }

    setActionLoading(true);
    setFormError('');
    try {
      if (editMode) {
        await api.put(`/vendors/${selectedId}`, formData);
      } else {
        await api.post('/vendors', formData);
      }
      handleCloseDialog();
      fetchVendors();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save vendor. Please check inputs.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusChange = async (id, currentStatus) => {
    const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    try {
      await api.patch(`/vendors/${id}/status`, { status: newStatus });
      fetchVendors();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle status');
    }
  };

  const handleDeleteVendor = async (id) => {
    if (!window.confirm('Are you sure you want to delete this vendor profile?')) return;
    try {
      await api.delete(`/vendors/${id}`);
      fetchVendors();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete vendor');
    }
  };

  const isProcurementOrAdmin = ['Admin', 'Procurement Officer'].includes(user?.role);
  const isAdminOrManager = ['Admin', 'Manager'].includes(user?.role);

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h2" sx={{ fontWeight: 800, mb: 1 }}>
            Vendor Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage the supplier database, categories, ratings, and status controls.
          </Typography>
        </Box>
        {isProcurementOrAdmin && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenAdd} size="large">
            Add Vendor
          </Button>
        )}
      </Box>

      {/* Filter and Search Panel */}
      <Paper component="form" onSubmit={handleSearchSubmit} sx={{ p: 3, mb: 4, border: '1px solid #E2E8F0' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by name, email, GSTIN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} />
              }}
            />
          </Grid>
          <Grid item xs={12} sm={2.5}>
            <TextField
              select
              fullWidth
              size="small"
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <MenuItem value="">All Categories</MenuItem>
              {CATEGORIES.map(cat => <MenuItem key={cat} value={cat}>{cat}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={2.5}>
            <TextField
              select
              fullWidth
              size="small"
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <MenuItem value="">All Statuses</MenuItem>
              {STATUSES.map(stat => <MenuItem key={stat} value={stat}>{stat}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={3} sx={{ display: 'flex', gap: 1 }}>
            <Button type="submit" variant="contained" color="secondary" fullWidth>
              Apply
            </Button>
            <IconButton onClick={handleResetFilters} color="inherit" sx={{ border: '1px solid #CBD5E0', borderRadius: 2 }}>
              <RefreshIcon />
            </IconButton>
          </Grid>
        </Grid>
      </Paper>

      {/* Vendors Table */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
          <CircularProgress color="primary" />
        </Box>
      ) : (
        <TableContainer component={Paper} sx={{ border: '1px solid #E2E8F0', boxShadow: 'none' }}>
          <Table sx={{ minWidth: 650 }}>
            <TableHead>
              <TableRow>
                <TableCell>Vendor Name</TableCell>
                <TableCell>GSTIN</TableCell>
                <TableCell>Email / Phone</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Rating</TableCell>
                <TableCell>Status</TableCell>
                {isProcurementOrAdmin && <TableCell align="right">Actions</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {vendors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={isProcurementOrAdmin ? 7 : 6} align="center" sx={{ py: 3 }}>
                    No vendors found. Try adjusting filters or create a new profile.
                  </TableCell>
                </TableRow>
              ) : (
                vendors.map((vendor) => (
                  <TableRow key={vendor._id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{vendor.name}</TableCell>
                    <TableCell>{vendor.gstNumber}</TableCell>
                    <TableCell>
                      <Typography variant="body2">{vendor.email}</Typography>
                      <Typography variant="caption" color="text.secondary">{vendor.phone}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={vendor.category} size="small" />
                    </TableCell>
                    <TableCell>
                      <Rating value={vendor.rating} readOnly precision={0.1} size="small" />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={vendor.status}
                        color={vendor.status === 'Active' ? 'success' : vendor.status === 'Pending' ? 'warning' : 'default'}
                        onClick={isAdminOrManager ? () => handleStatusChange(vendor._id, vendor.status) : undefined}
                        size="small"
                        sx={{ cursor: isAdminOrManager ? 'pointer' : 'default' }}
                      />
                    </TableCell>
                    {isProcurementOrAdmin && (
                      <TableCell align="right">
                        <IconButton onClick={() => handleOpenEdit(vendor)} color="primary" size="small">
                          <EditIcon fontSize="small" />
                        </IconButton>
                        {user.role === 'Admin' && (
                          <IconButton onClick={() => handleDeleteVendor(vendor._id)} color="error" size="small">
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={total}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </TableContainer>
      )}

      {/* Dialog for Add/Edit Vendor */}
      <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editMode ? 'Edit Vendor Profile' : 'Add New Vendor'}
        </DialogTitle>
        <DialogContent dividers>
          {formError && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
              {formError}
            </Alert>
          )}
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                name="name"
                label="Company Name"
                value={formData.name}
                onChange={handleInputChange}
                disabled={actionLoading}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                name="gstNumber"
                label="GSTIN Number"
                value={formData.gstNumber}
                onChange={handleInputChange}
                disabled={actionLoading}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                name="category"
                label="Category"
                select
                value={formData.category}
                onChange={handleInputChange}
                disabled={actionLoading}
              >
                {CATEGORIES.map(cat => <MenuItem key={cat} value={cat}>{cat}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                name="email"
                label="Corporate Email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                disabled={actionLoading}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                name="phone"
                label="Phone Number"
                value={formData.phone}
                onChange={handleInputChange}
                disabled={actionLoading}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                name="address"
                label="Complete Address"
                multiline
                rows={3}
                value={formData.address}
                onChange={handleInputChange}
                disabled={actionLoading}
              />
            </Grid>
            {editMode && (
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="status"
                  label="Vendor Status"
                  select
                  value={formData.status}
                  onChange={handleInputChange}
                  disabled={actionLoading}
                >
                  {STATUSES.map(stat => <MenuItem key={stat} value={stat}>{stat}</MenuItem>)}
                </TextField>
              </Grid>
            )}
            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mt: 1 }}>
                <Typography variant="body2" color="text.secondary">Vendor Rating</Typography>
                <Rating
                  name="rating"
                  value={formData.rating}
                  onChange={(event, newValue) => {
                    setFormData(prev => ({ ...prev, rating: newValue }));
                  }}
                  disabled={actionLoading}
                />
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={handleCloseDialog} color="inherit" disabled={actionLoading}>
            Cancel
          </Button>
          <Button onClick={handleSaveVendor} variant="contained" disabled={actionLoading}>
            {actionLoading ? <CircularProgress size={24} /> : 'Save Profile'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Vendors;
