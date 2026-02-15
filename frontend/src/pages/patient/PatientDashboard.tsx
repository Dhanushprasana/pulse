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
    Box
} from '@mui/material';
import {
    MonitorHeart as SymptomIcon,
    LocalHospital as HospitalIcon,
    FolderShared as RecordsIcon,
    EventNote as VisitIcon,
    Thermostat as HeatIcon,
    Air as AirIcon,
} from '@mui/icons-material';

export const PatientDashboard: React.FC = () => {
    const [patientData, setPatientData] = useState<any>(null);

    useEffect(() => {
        // Load patient data from localStorage
        const storedData = localStorage.getItem('patientData');
        if (storedData) {
            setPatientData(JSON.parse(storedData));
        }
    }, []);

    const actions = [
        {
            title: 'Check Symptoms',
            description: 'Analyze your symptoms with AI assistance.',
            icon: <SymptomIcon fontSize="large" />,
            color: 'primary.main',
            bgColor: '#F3E5F5',
            link: '/patient/symptom-check'
        },
        {
            title: 'Find Hospital',
            description: 'Locate nearby hospitals based on availability.',
            icon: <HospitalIcon fontSize="large" />,
            color: 'secondary.main',
            bgColor: '#FFEBEE',
            link: '/patient/hospitals'
        },
        {
            title: 'My Records',
            description: 'View your medical history and test results.',
            icon: <RecordsIcon fontSize="large" />,
            color: '#FF9800',
            bgColor: '#FFF3E0',
            link: '/patient/records'
        },
        {
            title: 'Track Visit',
            description: 'Monitor your current hospital visit status.',
            icon: <VisitIcon fontSize="large" />,
            color: '#E91E63',
            bgColor: '#FCE4EC',
            link: '/patient/visit'
        }
    ];

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Box mb={4}>
                <Typography variant="h4" component="h1" fontWeight="bold">
                    {patientData ? `Welcome, ${patientData.name}` : 'Patient Dashboard'}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    {patientData ? `District: ${patientData.districtId} | Insurance: ${patientData.insuranceProvider}` : 'Select an action to continue your healthcare journey.'}
                </Typography>
            </Box>

            {/* Climate Risk Alerts */}
            <Box mb={4}>
                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Card variant="outlined" sx={{ bgcolor: '#FFF5F5', borderColor: 'error.light', borderRadius: 3 }}>
                            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Avatar sx={{ bgcolor: 'error.main', color: 'white' }}><HeatIcon /></Avatar>
                                <Box>
                                    <Typography variant="subtitle1" fontWeight="bold" color="error.dark">Heatwave Warning</Typography>
                                    <Typography variant="body2" color="text.secondary">Upcoming 38°C peak. Stay hydrated and avoid outdoor activity.</Typography>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Card variant="outlined" sx={{ bgcolor: '#FFFBF2', borderColor: 'warning.light', borderRadius: 3 }}>
                            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Avatar sx={{ bgcolor: 'warning.main', color: 'white' }}><AirIcon /></Avatar>
                                <Box>
                                    <Typography variant="subtitle1" fontWeight="bold" color="warning.dark">Poor Air Quality</Typography>
                                    <Typography variant="body2" color="text.secondary">Elevated PM2.5 levels. Patients with respiratory issues should stay indoors.</Typography>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </Box>

            <Grid container spacing={3}>
                {actions.map((action, index) => (
                    <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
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
