import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#6B46C1', // Deep Purple
      light: '#9F7AEA',
      dark: '#553C9A',
      contrastText: '#FFFFFF'
    },
    secondary: {
      main: '#1A202C', // Deep Black
      light: '#4A5568',
      dark: '#0F0F12',
      contrastText: '#FFFFFF'
    },
    background: {
      default: '#F7FAFC', // Soft white
      paper: '#FFFFFF'
    },
    text: {
      primary: '#1A202C',
      secondary: '#4A5568'
    }
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontSize: '2.2rem', fontWeight: 700, letterSpacing: '-0.025em' },
    h2: { fontSize: '1.8rem', fontWeight: 700, letterSpacing: '-0.025em' },
    h3: { fontSize: '1.5rem', fontWeight: 600, letterSpacing: '-0.025em' },
    h4: { fontSize: '1.25rem', fontWeight: 600 },
    h5: { fontSize: '1rem', fontWeight: 600 },
    h6: { fontSize: '0.875rem', fontWeight: 600 },
    body1: { fontSize: '1rem', lineHeight: 1.5 },
    body2: { fontSize: '0.875rem', lineHeight: 1.43 },
    button: { textTransform: 'none', fontWeight: 600 }
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '8px 16px',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0px 4px 12px rgba(107, 70, 193, 0.2)',
            transform: 'translateY(-1px)'
          }
        },
        containedPrimary: {
          '&:hover': {
            backgroundColor: '#553C9A'
          }
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 4px 20px 0 rgba(0, 0, 0, 0.05)',
          border: '1px solid #E2E8F0',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 30px 0 rgba(107, 70, 193, 0.08)'
          }
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12
        }
      }
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          backgroundColor: '#F7FAFC',
          color: '#4A5568',
          fontWeight: 600,
          borderBottom: '2px solid #E2E8F0'
        }
      }
    }
  }
});

export default theme;
