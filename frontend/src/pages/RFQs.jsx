import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  MenuItem,
  Checkbox,
  ListItemText,
  InputLabel,
  FormControl,
  Select,
  OutlinedInput,
  Collapse,
  Alert,
  Divider,
  List,
  ListItem
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CompareArrows as CompareIcon,
  RateReview as BidIcon,
  RemoveCircle as RemoveIcon,
  CalendarToday as DateIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';

const RFQs = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [rfqs, setRfqs] = useState([]);
  const [vendors, setVendors] = useState([]); // Directory of vendors for assignments
  const [loading, setLoading] = useState(true);

  // RFQ Creation / Edit Dialog States
  const [openRfqDialog, setOpenRfqDialog] = useState(false);
  const [editRfqMode, setEditRfqMode] = useState(false);
  const [selectedRfqId, setSelectedRfqId] = useState(null);
  
  const [rfqForm, setRfqForm] = useState({
    title: '',
    description: '',
    deadline: '',
    status: 'Draft',
    productItems: [{ name: '', quantity: 1 }],
    assignedVendors: []
  });

  // Vendor Bidding Dialog States
  const [openBidDialog, setOpenBidDialog] = useState(false);
  const [selectedRfqForBid, setSelectedRfqForBid] = useState(null);
  const [existingQuotation, setExistingQuotation] = useState(null);
  
  const [bidForm, setBidForm] = useState({
    price: '',
    deliveryTime: '',
    notes: ''
  });

  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch RFQs and Vendor directory
  const loadData = async () => {
    setLoading(true);
    try {
      const rfqRes = await api.get('/rfqs');
      setRfqs(rfqRes.data.items);

      if (['Admin', 'Procurement Officer'].includes(user?.role)) {
        const vendorRes = await api.get('/vendors', { params: { limit: 100, status: 'Active' } });
        setVendors(vendorRes.data.items);
      }
    } catch (err) {
      console.error('Failed to load RFQ data:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenCreateRfq = () => {
    setEditRfqMode(false);
    setSelectedRfqId(null);
    setRfqForm({
      title: '',
      description: '',
      deadline: '',
      status: 'Draft',
      productItems: [{ name: '', quantity: 1 }],
      assignedVendors: []
    });
    setError('');
    setOpenRfqDialog(true);
  };

  const handleOpenEditRfq = (rfq) => {
    setEditRfqMode(true);
    setSelectedRfqId(rfq._id);
    
    // Format deadline date for HTML input type="date" (YYYY-MM-DD)
    const deadlineDate = rfq.deadline ? new Date(rfq.deadline).toISOString().slice(0, 10) : '';

    setRfqForm({
      title: rfq.title,
      description: rfq.description || '',
      deadline: deadlineDate,
      status: rfq.status,
      productItems: rfq.productItems.map(p => ({ name: p.name, quantity: p.quantity })),
      assignedVendors: rfq.assignedVendors.map(v => v._id || v)
    });
    setError('');
    setOpenRfqDialog(true);
  };

  const handleAddProductRow = () => {
    setRfqForm(prev => ({
      ...prev,
      productItems: [...prev.productItems, { name: '', quantity: 1 }]
    }));
  };

  const handleRemoveProductRow = (idx) => {
    if (rfqForm.productItems.length === 1) return;
    setRfqForm(prev => ({
      ...prev,
      productItems: prev.productItems.filter((_, i) => i !== idx)
    }));
  };

  const handleProductRowChange = (idx, field, value) => {
    const updated = rfqForm.productItems.map((item, i) => {
      if (i === idx) {
        return { ...item, [field]: value };
      }
      return item;
    });
    setRfqForm(prev => ({ ...prev, productItems: updated }));
  };

  const handleVendorsSelectChange = (event) => {
    const { value } = event.target;
    setRfqForm(prev => ({
      ...prev,
      assignedVendors: typeof value === 'string' ? value.split(',') : value
    }));
  };

  const handleSaveRFQ = async () => {
    const { title, deadline, productItems } = rfqForm;
    if (!title || !deadline) {
      setError('Title and Deadline are required fields.');
      return;
    }

    const hasEmptyProduct = productItems.some(p => !p.name || p.quantity < 1);
    if (hasEmptyProduct) {
      setError('All product items must have a description and a minimum quantity of 1.');
      return;
    }

    setActionLoading(true);
    setError('');
    try {
      if (editRfqMode) {
        await api.put(`/rfqs/${selectedRfqId}`, rfqForm);
      } else {
        await api.post('/rfqs', rfqForm);
      }
      setOpenRfqDialog(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save RFQ');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteRFQ = async (id) => {
    if (!window.confirm('Are you sure you want to delete this RFQ?')) return;
    try {
      await api.delete(`/rfqs/${id}`);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete RFQ');
    }
  };

  // Vendor bidding handlers
  const handleOpenBidding = async (rfq) => {
    setSelectedRfqForBid(rfq);
    setError('');
    setBidForm({ price: '', deliveryTime: '', notes: '' });
    setExistingQuotation(null);

    // Fetch if they already have a quotation
    try {
      const res = await api.get(`/quotations/rfq/${rfq._id}`);
      // Find the quotation matching this vendor
      const myQuote = res.data.find(q => q.vendor?._id === user?.vendorProfile || q.vendor === user?.vendorProfile);
      if (myQuote) {
        setExistingQuotation(myQuote);
        setBidForm({
          price: myQuote.price,
          deliveryTime: myQuote.deliveryTime,
          notes: myQuote.notes || ''
        });
      }
    } catch (err) {
      console.warn('No previous quotation found or failed to fetch: ', err.message);
    }

    setOpenBidDialog(true);
  };

  const handleSaveBid = async () => {
    const { price, deliveryTime } = bidForm;
    if (!price || !deliveryTime) {
      setError('Price and Delivery Time are required fields.');
      return;
    }

    setActionLoading(true);
    setError('');
    try {
      await api.post('/quotations', {
        rfqId: selectedRfqForBid._id,
        price: parseFloat(price),
        deliveryTime: parseInt(deliveryTime, 10),
        notes: bidForm.notes
      });
      setOpenBidDialog(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit bid');
    } finally {
      setActionLoading(false);
    }
  };

  const isProcurementOrAdmin = ['Admin', 'Procurement Officer'].includes(user?.role);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h2" sx={{ fontWeight: 800, mb: 1 }}>
            RFQs Workspace
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {isProcurementOrAdmin
              ? 'Draft and publish RFQs, manage product categories, and assign targeted suppliers.'
              : 'Review invitation opportunities and submit bid proposals.'}
          </Typography>
        </Box>
        {isProcurementOrAdmin && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreateRfq} size="large">
            Create RFQ
          </Button>
        )}
      </Box>

      {/* RFQ Listings Grid */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
          <CircularProgress color="primary" />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {rfqs.length === 0 ? (
            <Grid item xs={12}>
              <Paper sx={{ p: 4, textAlign: 'center', border: '1px solid #E2E8F0' }}>
                <Typography color="text.secondary">No Request For Quotations available.</Typography>
              </Paper>
            </Grid>
          ) : (
            rfqs.map((rfq) => (
              <Grid item xs={12} key={rfq._id}>
                <Card sx={{ border: '1px solid #E2E8F0', boxShadow: 'none' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} md={5}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                          <Typography variant="h4" sx={{ fontWeight: 750 }}>
                            {rfq.title}
                          </Typography>
                          <Chip
                            label={rfq.status}
                            size="small"
                            color={rfq.status === 'Open' ? 'success' : rfq.status === 'Closed' ? 'error' : 'secondary'}
                          />
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          {rfq.description || 'No description provided.'}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                            <DateIcon fontSize="inherit" />
                            Deadline: {new Date(rfq.deadline).toLocaleDateString()}
                          </Typography>
                        </Box>
                      </Grid>

                      <Grid item xs={12} md={4}>
                        <Typography variant="h6" color="text.secondary" sx={{ mb: 1, fontWeight: 700 }}>
                          Itemized Products:
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                          {rfq.productItems.map((item, index) => (
                            <Typography key={index} variant="body2" color="text.primary">
                              • {item.name} <strong>(Qty: {item.quantity})</strong>
                            </Typography>
                          ))}
                        </Box>
                      </Grid>

                      <Grid item xs={12} md={3} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                        {isProcurementOrAdmin ? (
                          <>
                            <Button
                              variant="outlined"
                              color="primary"
                              startIcon={<CompareIcon />}
                              onClick={() => navigate(`/compare/${rfq._id}`)}
                            >
                              Bids
                            </Button>
                            <IconButton onClick={() => handleOpenEditRfq(rfq)} color="primary">
                              <EditIcon />
                            </IconButton>
                            <IconButton onClick={() => handleDeleteRFQ(rfq._id)} color="error">
                              <DeleteIcon />
                            </IconButton>
                          </>
                        ) : (
                          // Vendor Actions
                          rfq.status === 'Open' && (
                            <Button
                              variant="contained"
                              color="primary"
                              startIcon={<BidIcon />}
                              onClick={() => handleOpenBidding(rfq)}
                            >
                              Submit Bid
                            </Button>
                          )
                        )}
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      )}

      {/* Dialog: Create/Edit RFQ */}
      <Dialog open={openRfqDialog} onClose={() => setOpenRfqDialog(false)} fullWidth maxWidth="md">
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editRfqMode ? 'Edit RFQ Details' : 'Create Request For Quotation'}
        </DialogTitle>
        <DialogContent dividers>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
          <Grid container spacing={2.5}>
            <Grid item xs={12} sm={8}>
              <TextField
                required
                fullWidth
                label="RFQ Title"
                name="title"
                value={rfqForm.title}
                onChange={(e) => setRfqForm(prev => ({ ...prev, title: e.target.value }))}
                disabled={actionLoading}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                required
                fullWidth
                label="Deadline Date"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={rfqForm.deadline}
                onChange={(e) => setRfqForm(prev => ({ ...prev, deadline: e.target.value }))}
                disabled={actionLoading}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Specification Details / Scope of Work"
                value={rfqForm.description}
                onChange={(e) => setRfqForm(prev => ({ ...prev, description: e.target.value }))}
                disabled={actionLoading}
              />
            </Grid>

            {/* Product list array */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>Line Items</Typography>
                <Button size="small" startIcon={<AddIcon />} onClick={handleAddProductRow} disabled={actionLoading}>
                  Add Item
                </Button>
              </Box>
              <TableContainer component={Paper} variant="outlined" sx={{ mb: 2 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Product / Item Description</TableCell>
                      <TableCell width={150}>Quantity</TableCell>
                      <TableCell width={80} align="center">Delete</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rfqForm.productItems.map((item, idx) => (
                      <TableRow key={idx}>
                        <TableCell>
                          <TextField
                            fullWidth
                            size="small"
                            placeholder="Item Name"
                            value={item.name}
                            onChange={(e) => handleProductRowChange(idx, 'name', e.target.value)}
                            disabled={actionLoading}
                          />
                        </TableCell>
                        <TableCell>
                          <TextField
                            fullWidth
                            size="small"
                            type="number"
                            value={item.quantity}
                            onChange={(e) => handleProductRowChange(idx, 'quantity', parseInt(e.target.value, 10))}
                            disabled={actionLoading}
                            inputProps={{ min: 1 }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <IconButton onClick={() => handleRemoveProductRow(idx)} disabled={rfqForm.productItems.length === 1 || actionLoading} color="error">
                            <RemoveIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>

            {/* Vendor Selector */}
            <Grid item xs={12} sm={8}>
              <FormControl fullWidth>
                <InputLabel id="vendors-select-label">Assign Target Vendors</InputLabel>
                <Select
                  labelId="vendors-select-label"
                  id="vendors-select"
                  multiple
                  value={rfqForm.assignedVendors}
                  onChange={handleVendorsSelectChange}
                  input={<OutlinedInput label="Assign Target Vendors" />}
                  renderValue={(selected) => {
                    return selected.map(id => {
                      const v = vendors.find(item => item._id === id);
                      return v ? v.name : id;
                    }).join(', ');
                  }}
                  disabled={actionLoading}
                >
                  {vendors.map((vendor) => (
                    <MenuItem key={vendor._id} value={vendor._id}>
                      <Checkbox checked={rfqForm.assignedVendors.indexOf(vendor._id) > -1} />
                      <ListItemText primary={vendor.name} secondary={vendor.category} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                select
                fullWidth
                label="RFQ Status"
                value={rfqForm.status}
                onChange={(e) => setRfqForm(prev => ({ ...prev, status: e.target.value }))}
                disabled={actionLoading}
              >
                <MenuItem value="Draft">Draft</MenuItem>
                <MenuItem value="Open">Open (Publish)</MenuItem>
                <MenuItem value="Closed">Closed</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setOpenRfqDialog(false)} color="inherit" disabled={actionLoading}>
            Cancel
          </Button>
          <Button onClick={handleSaveRFQ} variant="contained" disabled={actionLoading}>
            {actionLoading ? <CircularProgress size={24} /> : 'Save & Compile'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog: Submit/Edit Bids (Vendors) */}
      <Dialog open={openBidDialog} onClose={() => setOpenBidDialog(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ fontWeight: 800 }}>
          {existingQuotation ? 'Revise Bid Quotation' : 'Submit Bid Proposal'}
        </DialogTitle>
        <DialogContent dividers>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
          
          <Box sx={{ mb: 3 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
              RFQ: {selectedRfqForBid?.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {selectedRfqForBid?.description}
            </Typography>
          </Box>

          <Grid container spacing={2.5}>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                type="number"
                label="Bidding Quote (Total Price in INR)"
                value={bidForm.price}
                onChange={(e) => setBidForm(prev => ({ ...prev, price: e.target.value }))}
                disabled={actionLoading}
                placeholder="0.00"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                type="number"
                label="Delivery Lead Time (In Days)"
                value={bidForm.deliveryTime}
                onChange={(e) => setBidForm(prev => ({ ...prev, deliveryTime: e.target.value }))}
                disabled={actionLoading}
                placeholder="Days"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Vendor Remarks / Delivery Notes"
                value={bidForm.notes}
                onChange={(e) => setBidForm(prev => ({ ...prev, notes: e.target.value }))}
                disabled={actionLoading}
              />
            </Grid>
          </Grid>

          {/* Bid history trace */}
          {existingQuotation && existingQuotation.history?.length > 0 && (
            <Collapse in={true}>
              <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid #E2E8F0' }}>
                <Typography variant="h6" color="text.secondary" sx={{ mb: 1, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <InfoIcon fontSize="small" />
                  Submission History
                </Typography>
                <List dense>
                  {existingQuotation.history.map((h, i) => (
                    <ListItem key={i} sx={{ px: 0 }}>
                      <ListItemText
                        primary={`INR ${h.price.toLocaleString()} in ${h.deliveryTime} days`}
                        secondary={`Submitted on ${new Date(h.updatedAt).toLocaleString()}`}
                      />
                    </ListItem>
                  ))}
                </List>
              </Box>
            </Collapse>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setOpenBidDialog(false)} color="inherit" disabled={actionLoading}>
            Cancel
          </Button>
          <Button onClick={handleSaveBid} variant="contained" disabled={actionLoading}>
            {actionLoading ? <CircularProgress size={24} /> : (existingQuotation ? 'Update Proposal' : 'Submit Proposal')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RFQs;
