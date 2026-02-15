import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Box,
    Grid,
    Card,
    CardContent,
    CardMedia,
    Chip,
    Button,
    Rating,
    TextField,
    InputAdornment,
    LinearProgress,
} from '@mui/material';
import {
    Search as SearchIcon,
    LocationOn as LocationIcon,
    Timer as WaitIcon,
    Hotel as BedIcon,
} from '@mui/icons-material';
import { mockServices } from '../../data/mockData';
import type { Hospital } from '../../types';

export const HospitalSuggestions: React.FC = () => {
    const [hospitals, setHospitals] = useState<Hospital[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const fetchHospitals = async () => {
            const data = await mockServices.getHospitals();
            setHospitals(data);
            setLoading(false);
        };
        fetchHospitals();
    }, []);

    const filteredHospitals = hospitals.filter(h =>
        h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        h.location.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Box mb={4}>
                <Typography variant="h4" fontWeight="bold" gutterBottom>Recommended Hospitals</Typography>
                <Typography variant="body1" color="text.secondary">Based on your location and assessment results.</Typography>
            </Box>

            <Box display="flex" justifyContent="space-between" alignItems="center" bgcolor="white" p={2} borderRadius={3} border="1px solid #edf2f7" mb={4}>
                <TextField
                    fullWidth
                    placeholder="Search by name or location..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    size="small"
                    InputProps={{
                        startAdornment: <InputAdornment position="start"><SearchIcon color="action" /></InputAdornment>,
                    }}
                    sx={{ bgcolor: 'white' }}
                />
                <Button variant="outlined" color="inherit" sx={{ ml: 2, px: 4, borderRadius: 100, borderColor: '#edf2f7' }}>Filter</Button>
            </Box>

            {loading && <LinearProgress sx={{ mb: 4 }} />}

            <Grid container spacing={3}>
                {filteredHospitals.map((hospital) => (
                    <Grid size={{ xs: 12, md: 6 }} key={hospital.id}>
                        <Card variant="outlined" sx={{ display: 'flex', height: '100%', transition: '0.3s', '&:hover': { boxShadow: 6 } }}>
                            <CardMedia
                                component="img"
                                sx={{ width: 160, display: { xs: 'none', sm: 'block' } }}
                                image={hospital.imageUrl}
                                alt={hospital.name}
                            />
                            <CardContent sx={{ flex: 1 }}>
                                <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                                    <Box>
                                        <Typography variant="h6" fontWeight="bold">{hospital.name}</Typography>
                                        <Box display="flex" alignItems="center" gap={0.5} mb={1}>
                                            <Rating value={hospital.rating} readOnly precision={0.1} size="small" />
                                            <Typography variant="caption" color="text.secondary">({hospital.rating})</Typography>
                                        </Box>
                                    </Box>
                                    <Chip label={hospital.type} size="small" color="primary" variant="outlined" />
                                </Box>

                                <Box display="flex" alignItems="center" gap={0.5} color="text.secondary" mb={0.5}>
                                    <LocationIcon fontSize="inherit" />
                                    <Typography variant="body2">{hospital.location} • {hospital.distance}</Typography>
                                </Box>

                                <Box display="flex" gap={2} my={2}>
                                    <Box textAlign="center">
                                        <Typography variant="caption" display="block" color="text.secondary">EST. WAIT</Typography>
                                        <Box display="flex" alignItems="center" gap={0.5}>
                                            <WaitIcon fontSize="small" color="warning" />
                                            <Typography variant="body2" fontWeight="bold">{hospital.waitTime}</Typography>
                                        </Box>
                                    </Box>
                                    <Box textAlign="center">
                                        <Typography variant="caption" display="block" color="text.secondary">BEDS AVAILABLE</Typography>
                                        <Box display="flex" alignItems="center" gap={0.5}>
                                            <BedIcon fontSize="small" color="success" />
                                            <Typography variant="body2" fontWeight="bold">{hospital.availableBeds}/{hospital.totalBeds}</Typography>
                                        </Box>
                                    </Box>
                                </Box>

                                <Box display="flex" gap={0.5} flexWrap="wrap" mb={2}>
                                    {hospital.specialties.map((spec, idx) => (
                                        <Chip key={idx} label={spec} size="small" sx={{ fontSize: '0.7rem' }} />
                                    ))}
                                </Box>

                                <Button
                                    variant="contained"
                                    fullWidth
                                    color="secondary"
                                    sx={{ borderRadius: 100, mt: 1 }}
                                >
                                    Select Hospital
                                </Button>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>
        </Container>
    );
};
