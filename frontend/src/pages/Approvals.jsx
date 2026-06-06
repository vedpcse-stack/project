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
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert
} from '@mui/material';
import { FactCheck as ApprovalIcon } from '@mui/icons-material';
import api from '../services/api';

const Approvals = () => {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);

  // Remarks Dialog
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedQuoteId, setSelectedQuoteId] = useState(null);
  const [selectedRfqId, setSelectedRfqId] = useState(null);
  const [status, setStatus] = useState('Approved'); // Approved / Rejected
  const [remarks, setRemarks] = useState('');
  
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchPendingApprovals = async () => {
    setLoading(true);
    try {
      const res = await api.get('/approvals/pending');
      setPending(res.data);
    } catch (err) {
      console.error('Failed to load pending approvals:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingApprovals();
  }, []);

  const handleOpenDecision = (quoteId, rfqId, decisionStatus) => {
    setSelectedQuoteId(quoteId);
    setSelectedRfqId(rfqId);
    setStatus(decisionStatus);
    setRemarks('');
    setError('');
    setOpenDialog(true);
  };

  const handleSaveDecision = async () => {
    setActionLoading(true);
    setError('');
    try {
      await api.post('/approvals', {
        quotationId: selectedQuoteId,
        rfqId: selectedRfqId,
        status,
        remarks
      });
      setOpenDialog(false);
      fetchPendingApprovals();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit decision');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h2" sx={{ fontWeight: 800, mb: 1 }}>
          Approval Desk
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Evaluate submitted quotation proposals and authorize Purchase Order creation.
        </Typography>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
          <CircularProgress color="primary" />
        </Box>
      ) : (
        <TableContainer component={Paper} sx={{ border: '1px solid #E2E8F0', boxShadow: 'none' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>RFQ Reference</TableCell>
                <TableCell>Vendor Bidding</TableCell>
                <TableCell>Quoted Bidding Price</TableCell>
                <TableCell>Delivery Lead Time</TableCell>
                <TableCell>Supplier Notes</TableCell>
                <TableCell align="right">Decide</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pending.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    All caught up! No pending quotations awaiting approval.
                  </TableCell>
                </TableRow>
              ) : (
                pending.map((item) => (
                  <TableRow key={item._id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {item.rfq?.title || 'Unknown RFQ'}
                    </TableCell>
                    <TableCell>{item.quotation?.vendor?.name || 'Loading...'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>
                      INR {item.quotation?.price?.toLocaleString() || '0.00'}
                    </TableCell>
                    <TableCell>{item.quotation?.deliveryTime || '--'} Days</TableCell>
                    <TableCell sx={{ maxWidth: 200, color: 'text.secondary' }}>
                      {item.quotation?.notes || '--'}
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                        <Button
                          variant="contained"
                          color="success"
                          size="small"
                          onClick={() => handleOpenDecision(item.quotation?._id, item.rfq?._id, 'Approved')}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="outlined"
                          color="error"
                          size="small"
                          onClick={() => handleOpenDecision(item.quotation?._id, item.rfq?._id, 'Rejected')}
                        >
                          Reject
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Decision Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ fontWeight: 800 }}>
          Confirm Bid decision ({status})
        </DialogTitle>
        <DialogContent dividers>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Input any authorization remarks or rejection reasons for auditing.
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
          <Button onClick={() => setOpenDialog(false)} color="inherit" disabled={actionLoading}>
            Cancel
          </Button>
          <Button
            onClick={handleSaveDecision}
            variant="contained"
            color={status === 'Approved' ? 'success' : 'error'}
            disabled={actionLoading}
          >
            {actionLoading ? <CircularProgress size={24} /> : `Confirm ${status}`}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Approvals;
