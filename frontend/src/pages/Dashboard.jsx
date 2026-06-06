import React, { useState, useEffect } from 'react';
import {
  Grid,
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Avatar,
  Divider,
  Paper
} from '@mui/material';
import {
  People as VendorIcon,
  Assignment as RFQIcon,
  FactCheck as ApprovalIcon,
  ReceiptLong as POIcon,
  Description as InvoiceIcon,
  Circle as ActivityIcon
} from '@mui/icons-material';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';

const COLORS = ['#9F7AEA', '#6B46C1', '#553C9A', '#319795', '#2B6CB0'];

const Dashboard = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [activities, setActivities] = useState([]);
  const [spendingTrend, setSpendingTrend] = useState([]);
  const [rfqStatusStats, setRfqStatusStats] = useState([]);
  const [topVendors, setTopVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get('/system/dashboard-metrics');
        setMetrics(res.data.metrics);
        setActivities(res.data.recentActivities);
        setSpendingTrend(res.data.spendingTrend);
        setRfqStatusStats(res.data.rfqStatusStats);
        setTopVendors(res.data.topVendors);
      } catch (err) {
        console.error('Failed to load dashboard metrics:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  const cards = [
    { title: 'Total Vendors', value: metrics?.totalVendors || 0, icon: <VendorIcon fontSize="large" />, color: '#6B46C1', roles: ['Admin', 'Manager', 'Procurement Officer'] },
    { title: 'Active RFQs', value: metrics?.activeRFQs || 0, icon: <RFQIcon fontSize="large" />, color: '#9F7AEA', roles: ['Admin', 'Manager', 'Procurement Officer', 'Vendor'] },
    { title: 'Pending Approvals', value: metrics?.pendingApprovals || 0, icon: <ApprovalIcon fontSize="large" />, color: '#E53E3E', roles: ['Admin', 'Manager'] },
    { title: 'Purchase Orders', value: metrics?.purchaseOrders || 0, icon: <POIcon fontSize="large" />, color: '#319795', roles: ['Admin', 'Manager', 'Procurement Officer', 'Vendor'] },
    { title: 'Invoices Filed', value: metrics?.invoices || 0, icon: <InvoiceIcon fontSize="large" />, color: '#2B6CB0', roles: ['Admin', 'Manager', 'Procurement Officer', 'Vendor'] }
  ];

  const visibleCards = cards.filter(card => card.roles.includes(user?.role));

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h2" sx={{ fontWeight: 800, mb: 1 }}>
          Welcome back, {user?.name}!
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here is a summary of the procurement workspace for role: <strong>{user?.role}</strong>
        </Typography>
      </Box>

      {/* KPI Cards Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {visibleCards.map((card, idx) => (
          <Grid item xs={12} sm={6} md={3} key={idx}>
            <Card
              sx={{
                position: 'relative',
                overflow: 'hidden',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  height: '100%',
                  width: 5,
                  background: card.color
                }
              }}
            >
              <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}>
                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600, mb: 1 }}>
                    {card.title}
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 800 }}>
                    {card.value}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: `${card.color}15`, color: card.color, width: 56, height: 56 }}>
                  {card.icon}
                </Avatar>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Charts & Details Grid */}
      <Grid container spacing={4}>
        
        {/* Spending trend chart */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, border: '1px solid #E2E8F0', height: 400, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
              Procurement Spending Trend (INR)
            </Typography>
            <Box sx={{ flexGrow: 1 }}>
              <ResponsiveContainer width="100%" height="95%">
                <AreaChart data={spendingTrend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6B46C1" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#6B46C1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#A0AEC0" fontSize={12} />
                  <YAxis stroke="#A0AEC0" fontSize={12} />
                  <Tooltip formatter={(value) => [`INR ${value.toLocaleString()}`, 'Spending']} />
                  <Area type="monotone" dataKey="amount" stroke="#6B46C1" strokeWidth={2} fillOpacity={1} fill="url(#colorSpend)" />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* RFQ Status Distribution (Pie Chart) */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, border: '1px solid #E2E8F0', height: 400, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
              RFQ Distribution
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 2 }}>
              Total compiled RFQs by phase
            </Typography>
            <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <ResponsiveContainer width="100%" height="80%">
                <PieChart>
                  <Pie
                    data={rfqStatusStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {rfqStatusStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Top Vendors bar chart */}
        {user?.role !== 'Vendor' && (
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, border: '1px solid #E2E8F0', minHeight: 350 }}>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
                Top Performing Vendors (Rating)
              </Typography>
              <Box sx={{ height: 250 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topVendors} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#A0AEC0" fontSize={11} tickFormatter={(value) => value.slice(0, 12) + '...'} />
                    <YAxis domain={[0, 5]} stroke="#A0AEC0" fontSize={11} />
                    <Tooltip />
                    <Bar dataKey="rating" fill="#6B46C1" radius={[4, 4, 0, 0]} maxBarSize={45}>
                      {topVendors.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </Grid>
        )}

        {/* Recent Activity Log list */}
        <Grid item xs={12} md={user?.role === 'Vendor' ? 12 : 6}>
          <Paper sx={{ p: 3, border: '1px solid #E2E8F0', height: 350, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
              Recent Workspace Activity
            </Typography>
            <Box sx={{ overflowY: 'auto', flexGrow: 1 }}>
              <List sx={{ p: 0 }}>
                {activities.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" sx={{ p: 3, textAlign: 'center' }}>
                    No recent activities recorded.
                  </Typography>
                ) : (
                  activities.map((act, idx) => (
                    <Box key={act._id || idx}>
                      <ListItem sx={{ px: 0, py: 1.5 }}>
                        <ListItemIcon sx={{ minWidth: 35 }}>
                          <ActivityIcon sx={{ fontSize: 12, color: 'primary.light' }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {act.action.replace(/_/g, ' ')}
                            </Typography>
                          }
                          secondary={
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                              <Typography variant="caption" color="text.secondary">
                                {act.details}
                              </Typography>
                              <Typography variant="caption" color="text.disabled">
                                {new Date(act.timestamp).toLocaleTimeString()}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                      {idx < activities.length - 1 && <Divider />}
                    </Box>
                  ))
                )}
              </List>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
