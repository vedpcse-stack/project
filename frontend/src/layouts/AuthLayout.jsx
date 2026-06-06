import React from 'react';
import { Box, Paper, Typography } from '@mui/material';

const AuthLayout = ({ children, title = 'VendorBridge' }) => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at 10% 20%, rgba(107, 70, 193, 0.05) 0%, rgba(0, 0, 0, 0.03) 90%), #FFFFFF',
        padding: 3
      }}
    >
      <Paper
        elevation={0}
        sx={{
          padding: { xs: 4, sm: 6 },
          width: '100%',
          maxWidth: 450,
          border: '1px solid #E2E8F0',
          boxShadow: '0 10px 30px rgba(107, 70, 193, 0.04)',
          borderRadius: 4,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: 6,
            background: 'linear-gradient(90deg, #6B46C1 0%, #9F7AEA 100%)'
          }
        }}
      >
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography
            variant="h4"
            component="h1"
            sx={{
              fontWeight: 800,
              background: 'linear-gradient(90deg, #1A202C 0%, #6B46C1 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.03em',
              mb: 1
            }}
          >
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Procurement & Vendor Management ERP
          </Typography>
        </Box>
        {children}
      </Paper>
    </Box>
  );
};

export default AuthLayout;
