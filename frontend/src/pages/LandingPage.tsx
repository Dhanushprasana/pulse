import React from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    CardActionArea,
    Button
} from '@mui/material';
import {
    Person as PersonIcon,
    LocalHospital as HospitalIcon,
    Public as ClimateIcon,
    ArrowForward,
    Login as LoginIcon
} from '@mui/icons-material';
import { API_URL } from '../config/api';

export const LandingPage: React.FC = () => {
    const navigate = useNavigate();

    const handleQuickLogin = async (portal: 'patient' | 'hospital') => {
        try {
            const credentials = portal === 'patient'
                ? { email: 'john@example.com', password: 'password123' }
                : { email: 'chennai@pulse.ai', password: 'password123' };

            const endpoint = portal === 'patient' ? '/patients/login' : '/hospitals/login';
            const response = await fetch(`${API_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(credentials),
            });

            const result = await response.json();

            if (result.success) {
                // Store user data in localStorage
                const userData = portal === 'patient' ? result.patient : result.hospital;
                localStorage.setItem(`${portal}Data`, JSON.stringify(userData));
                localStorage.setItem('userType', portal);

                // Navigate to dashboard
                navigate(`/${portal}/dashboard`);
            } else {
                console.error('Login failed:', result.message);
                alert('Login failed. Please try again.');
            }
        } catch (error) {
            console.error('Login error:', error);
            alert('An error occurred during login.');
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                bgcolor: '#f5f7fa',
                display: 'flex',
                alignItems: 'center',
                py: 8
            }}
        >
            <Container maxWidth="lg">
                {/* Header */}
                <Box textAlign="center" mb={8}>
                    <Typography
                        variant="h2"
                        component="h1"
                        fontWeight="700"
                        color="primary"
                        gutterBottom
                        sx={{ fontSize: { xs: '2.5rem', md: '3.5rem' } }}
                    >
                        Pulse
                    </Typography>
                    <Typography variant="h6" color="text.secondary" fontWeight="400">
                        Advanced Healthcare Management Platform
                    </Typography>
                </Box>

                {/* Portal Cards */}
                <Grid container spacing={4} justifyContent="center">
                    {/* Patient Portal */}
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Card
                            elevation={0}
                            sx={{
                                height: '100%',
                                borderRadius: 3,
                                border: '1px solid',
                                borderColor: 'divider',
                                bgcolor: 'white',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    transform: 'translateY(-8px)',
                                    boxShadow: '0 12px 24px rgba(0,0,0,0.1)',
                                    borderColor: 'primary.main'
                                }
                            }}
                        >
                            <CardActionArea
                                component={RouterLink}
                                to="/patient/dashboard"
                                sx={{ height: '100%', p: 4, bgcolor: 'white' }}
                            >
                                <CardContent sx={{ textAlign: 'center', bgcolor: 'white' }}>
                                    <Box
                                        sx={{
                                            width: 72,
                                            height: 72,
                                            borderRadius: '50%',
                                            bgcolor: 'primary.main',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            margin: '0 auto 24px',
                                        }}
                                    >
                                        <PersonIcon sx={{ fontSize: 36, color: 'white' }} />
                                    </Box>
                                    <Typography variant="h5" fontWeight="600" gutterBottom>
                                        Patient Portal
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                        Check symptoms, find hospitals, and track your health records.
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'primary.main', fontWeight: '600' }}>
                                        Enter Portal <ArrowForward sx={{ ml: 1, fontSize: 20 }} />
                                    </Box>
                                </CardContent>
                            </CardActionArea>
                        </Card>
                        <Box mt={2} textAlign="center">
                            <Button
                                variant="contained"
                                size="small"
                                startIcon={<LoginIcon />}
                                onClick={() => handleQuickLogin('patient')}
                                sx={{
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    px: 3
                                }}
                            >
                                Quick Login (Demo)
                            </Button>
                            <Typography variant="caption" display="block" color="text.secondary" mt={1}>
                                john@example.com
                            </Typography>
                        </Box>
                    </Grid>

                    {/* Hospital Portal */}
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Card
                            elevation={0}
                            sx={{
                                height: '100%',
                                borderRadius: 3,
                                border: '1px solid',
                                borderColor: 'divider',
                                bgcolor: 'white',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    transform: 'translateY(-8px)',
                                    boxShadow: '0 12px 24px rgba(0,0,0,0.1)',
                                    borderColor: 'success.main'
                                }
                            }}
                        >
                            <CardActionArea
                                component={RouterLink}
                                to="/hospital/dashboard"
                                sx={{ height: '100%', p: 4, bgcolor: 'white' }}
                            >
                                <CardContent sx={{ textAlign: 'center', bgcolor: 'white' }}>
                                    <Box
                                        sx={{
                                            width: 72,
                                            height: 72,
                                            borderRadius: '50%',
                                            bgcolor: 'success.main',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            margin: '0 auto 24px',
                                        }}
                                    >
                                        <HospitalIcon sx={{ fontSize: 36, color: 'white' }} />
                                    </Box>
                                    <Typography variant="h5" fontWeight="600" gutterBottom>
                                        Hospital Portal
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                        Manage patients, triage, and coordinate transfers efficiently.
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'success.main', fontWeight: '600' }}>
                                        Enter Dashboard <ArrowForward sx={{ ml: 1, fontSize: 20 }} />
                                    </Box>
                                </CardContent>
                            </CardActionArea>
                        </Card>
                        <Box mt={2} textAlign="center">
                            <Button
                                variant="contained"
                                size="small"
                                color="success"
                                startIcon={<LoginIcon />}
                                onClick={() => handleQuickLogin('hospital')}
                                sx={{
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    px: 3
                                }}
                            >
                                Quick Login (Demo)
                            </Button>
                            <Typography variant="caption" display="block" color="text.secondary" mt={1}>
                                chennai@pulse.ai
                            </Typography>
                        </Box>
                    </Grid>

                    {/* Climate Manager */}
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Card
                            elevation={0}
                            sx={{
                                height: '100%',
                                borderRadius: 3,
                                border: '1px solid',
                                borderColor: 'divider',
                                bgcolor: 'white',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    transform: 'translateY(-8px)',
                                    boxShadow: '0 12px 24px rgba(0,0,0,0.1)',
                                    borderColor: 'info.main'
                                }
                            }}
                        >
                            <CardActionArea
                                component={RouterLink}
                                to="/climate/dashboard"
                                sx={{ height: '100%', p: 4, bgcolor: 'white' }}
                            >
                                <CardContent sx={{ textAlign: 'center', bgcolor: 'white' }}>
                                    <Box
                                        sx={{
                                            width: 72,
                                            height: 72,
                                            borderRadius: '50%',
                                            bgcolor: 'info.main',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            margin: '0 auto 24px',
                                        }}
                                    >
                                        <ClimateIcon sx={{ fontSize: 36, color: 'white' }} />
                                    </Box>
                                    <Typography variant="h5" fontWeight="600" gutterBottom>
                                        Climate Manager
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                        Monitor climate-health correlations, trends, and predictive risks.
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'info.main', fontWeight: '600' }}>
                                        View Analytics <ArrowForward sx={{ ml: 1, fontSize: 20 }} />
                                    </Box>
                                </CardContent>
                            </CardActionArea>
                        </Card>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
};
