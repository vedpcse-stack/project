import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Rating,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  IconButton
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  FactCheck as ApprovalIcon,
  ReceiptLong as POIcon,
  TrendingDown as PriceIcon,
  Timer as DeliveryIcon
} from '@mui/icons-material';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';

const CompareQuotations = () => {
  const { rfqId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [rfq, setRfq] = useState(null);
  const [quotations, setQuotations] = useState([]);
  const [approvals, setApprovals] = useState([]); // Already approved bids
  const [lowestPrice, setLowestPrice] = useState(0);
  const [fastestDelivery, setFastestDelivery] = useState(0);
  const [loading, setLoading] = useState(true);

  // Approval remarks dialog states
  const [openApprovalDialog, setOpenApprovalDialog] = useState(false);
  const [selectedQuoteId, setSelectedQuoteId] = useState(null);
  const [approvalStatus, setApprovalStatus] = useState('Approved'); // Approved / Rejected
  const [remarks, setRemarks] = useState('');
  
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchComparisonData = async () => {
    setLoading(true);
    try {
      // Fetch comparison matrix
      const matrixRes = await api.get(`/quotations/rfq/${rfqId}/comparison`);
      setRfq(matrixRes.data.rfq);
      setQuotations(matrixRes.data.quotations);
      setLowestPrice(matrixRes.data.lowestPrice);
      setFastestDelivery(matrixRes.data.fastestDelivery);

      // Fetch approvals for this RFQ to see which quotes are approved
      const approvalsRes = await api.get('/approvals/pending'); // can filter or get all
      // Let's assume we can fetch active approvals or PO status.
      // We will check if PO has been generated for a quote
      const poRes = await api.get('/purchase-orders');
      const approvedQuotes = poRes.data.map(po => po.quotation?._id || po.quotation);
      setApprovals(approvedQuotes);

    } catch (err) {
      console.error('Failed to load comparison statistics:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComparisonData();
  }, [rfqId]);

  const handleOpenApprovalDialog = (quoteId, status) => {
    setSelectedQuoteId(quoteId);
    setApprovalStatus(status);
    setRemarks('');
    setError('');
    setOpenApprovalDialog(true);
  };

  const handleProcessApproval = async () => {
    setActionLoading(true);
    setError('');
    try {
      await api.post('/approvals', {
        quotationId: selectedQuoteId,
        rfqId,
        status: approvalStatus,
        remarks
      });
      setOpenApprovalDialog(false);
      fetchComparisonData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record decision');
    } finally {
      setActionLoading(false);
    }
  };

  const handleGeneratePO = async (quoteId) => {
    if (!window.confirm('Do you want to generate a formal Purchase Order from this approved quotation?')) return;
    try {
      const res = await api.post('/purchase-orders', { quotationId: quoteId });
      alert(`PO ${res.data.poNumber} generated successfully!`);
      navigate('/purchase-orders');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to generate PO. Make sure the bid is approved by a manager first.');
    }
  };

  const isManager = user?.role === 'Manager';
  const isProcurement = user?.role === 'Procurement Officer' || user?.role === 'Admin';

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <IconButton component={Link} to="/rfqs" sx={{ border: '1px solid #E2E8F0', borderRadius: 2 }}>
          <BackIcon />
        </IconButton>
        <Box>
          <Typography variant="h2" sx={{ fontWeight: 800, mb: 0.5 }}>
            Bid Comparison Board
          </Typography>
          <Typography variant="body1" color="text.secondary">
            RFQ Title: <strong>{rfq?.title}</strong> | Compare pricing, delivery speed, and ratings side-by-side.
          </Typography>
        </Box>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
          <CircularProgress color="primary" />
        </Box>
      ) : (
        <Grid container spacing={3}>
          
          {/* Summary matrix info card */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3, border: '1px solid #E2E8F0', display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Avatar sx={{ bgcolor: 'success.light', color: 'success.contrastText' }}>
                  <PriceIcon />
                </Avatar>
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block">Lowest Bid Price</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: 'success.main' }}>
                    INR {lowestPrice !== Infinity ? lowestPrice.toLocaleString() : '0.00'}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Avatar sx={{ bgcolor: 'primary.light', color: 'white' }}>
                  <DeliveryIcon />
                </Avatar>
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block">Fastest Delivery Lead</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: 'primary.main' }}>
                    {fastestDelivery !== Infinity ? `${fastestDelivery} Days` : 'N/A'}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>

          {/* Comparison Matrix Table */}
          <Grid item xs={12}>
            <TableContainer component={Paper} sx={{ border: '1px solid #E2E8F0', boxShadow: 'none' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Vendor Details</TableCell>
                    <TableCell>Vendor Rating</TableCell>
                    <TableCell>Quoted Bidding Price</TableCell>
                    <TableCell>Lead Time</TableCell>
                    <TableCell>Supplier Notes</TableCell>
                    <TableCell align="right">Workflow Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {quotations.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                        No bids submitted for this RFQ yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    quotations.map((quote) => {
                      const isPoGenerated = approvals.includes(quote._id);
                      return (
                        <TableRow key={quote._id} hover>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                              {quote.vendor?.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              GSTIN: {quote.vendor?.gstNumber}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Rating value={quote.vendor?.rating} readOnly size="small" />
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                INR {quote.price.toLocaleString()}
                              </Typography>
                              {quote.isLowestPrice && (
                                <Chip label="Lowest" size="small" color="success" sx={{ height: 20 }} />
                              )}
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {quote.deliveryTime} Days
                              </Typography>
                              {quote.isFastestDelivery && (
                                <Chip label="Fastest" size="small" color="primary" sx={{ height: 20 }} />
                              )}
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ maxWidth: 200, color: 'text.secondary' }}>
                              {quote.notes || '--'}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            
                            {/* Manager Actions */}
                            {isManager && (
                              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                                <Button
                                  variant="outlined"
                                  color="success"
                                  size="small"
                                  startIcon={<ApprovalIcon />}
                                  onClick={() => handleOpenApprovalDialog(quote._id, 'Approved')}
                                >
                                  Approve
                                </Button>
                                <Button
                                  variant="outlined"
                                  color="error"
                                  size="small"
                                  onClick={() => handleOpenApprovalDialog(quote._id, 'Rejected')}
                                >
                                  Reject
                                </Button>
                              </Box>
                            )}

                            {/* Procurement Officer Actions */}
                            {isProcurement && (
                              <Button
                                variant="contained"
                                color="primary"
                                size="small"
                                startIcon={<POIcon />}
                                onClick={() => handleGeneratePO(quote._id)}
                                disabled={isPoGenerated}
                              >
                                {isPoGenerated ? 'PO Generated' : 'Create PO'}
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Grid>
        </Grid>
      )}

      {/* Dialog: Approval decision */}
      <Dialog open={openApprovalDialog} onClose={() => setOpenApprovalDialog(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ fontWeight: 800 }}>
          Record Bid decision ({approvalStatus})
        </DialogTitle>
        <DialogContent dividers>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Provide comments or authorization remarks for this quotation action.
          </Typography>
          <TextField
            fullWidth
            required
            label="Remarks / Comments"
            multiline
            rows={3}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            disabled={actionLoading}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setOpenApprovalDialog(false)} color="inherit" disabled={actionLoading}>
            Cancel
          </Button>
          <Button
            onClick={handleProcessApproval}
            variant="contained"
            color={approvalStatus === 'Approved' ? 'success' : 'error'}
            disabled={actionLoading}
          >
            {actionLoading ? <CircularProgress size={24} /> : `Confirm ${approvalStatus}`}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CompareQuotations;
