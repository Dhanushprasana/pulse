import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    CardActionArea,
    Avatar,
    Box,
    Chip
} from '@mui/material';
import {
    PersonAdd as RegisterIcon,
    PriorityHigh as TriageIcon,
    History as HistoryIcon,
    CompareArrows as TransferIcon,
    Public as ClimateIcon
} from '@mui/icons-material';

export const HospitalDashboard: React.FC = () => {
    const [hospitalData, setHospitalData] = useState<any>(null);

    useEffect(() => {
        // Load hospital data from localStorage
        const storedData = localStorage.getItem('hospitalData');
        if (storedData) {
            setHospitalData(JSON.parse(storedData));
        }
    }, []);

    const actions = [
        {
            title: 'Register Patient',
            description: 'Add new patients and upload EHR data.',
            icon: <RegisterIcon fontSize="large" />,
            color: 'primary.main',
            bgColor: 'primary.light',
            link: '/hospital/register'
        },
        {
            title: 'Triage Queue',
            description: 'AI-prioritized patient list for attention.',
            icon: <TriageIcon fontSize="large" />,
            color: 'success.main',
            bgColor: 'success.light',
            link: '/hospital/triage'
        },
        {
            title: 'Patient Records',
            description: 'Access full history and AI explanations.',
            icon: <HistoryIcon fontSize="large" />,
            color: 'info.main',
            bgColor: 'info.light',
            link: '/hospital/records'
        },
        {
            title: 'Transfer Center',
            description: 'Manage hospital-to-hospital transfers.',
            icon: <TransferIcon fontSize="large" />,
            color: 'secondary.main',
            bgColor: 'secondary.light',
            link: '/hospital/transfers'
        },
        {
            title: 'Climate Analytics',
            description: 'Regional climate-health risk insights.',
            icon: <ClimateIcon fontSize="large" />,
            color: 'info.main',
            bgColor: 'info.light',
            link: '/climate/dashboard'
        }
    ];

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Box mb={4}>
                <Typography variant="h4" component="h1" fontWeight="bold">
                    {hospitalData ? hospitalData.name : 'Hospital Dashboard'}
                </Typography>
                {hospitalData && (
                    <Box display="flex" gap={1} mt={1} alignItems="center">
                        <Typography variant="body1" color="text.secondary">
                            {hospitalData.location} | {hospitalData.districtId}
                        </Typography>
                        <Chip
                            label={`${hospitalData.availableBeds} beds available`}
                            color="success"
                            size="small"
                        />
                    </Box>
                )}
            </Box>

            <Grid container spacing={3}>
                {actions.map((action, index) => (
                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={index}>
                        <Card
                            sx={{
                                height: '100%',
                                transition: '0.3s',
                                '&:hover': { boxShadow: 6 }
                            }}
                        >
                            <CardActionArea sx={{ height: '100%', p: 2 }} component={Link} to={action.link}>
                                <CardContent>
                                    <Avatar
                                        sx={{
                                            bgcolor: action.bgColor,
                                            color: action.color,
                                            mb: 2,
                                            width: 56,
                                            height: 56
                                        }}
                                    >
                                        {action.icon}
                                    </Avatar>
                                    <Typography variant="h6" component="div" gutterBottom>
                                        {action.title}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {action.description}
                                    </Typography>
                                </CardContent>
                            </CardActionArea>
                        </Card>
                    </Grid>
                ))}
            </Grid>
        </Container>
    );
};
