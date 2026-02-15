import React from 'react';
import {
    Container,
    Typography,
    Paper,
    Grid,
    TextField,
    Card,
    CardContent,
    Avatar,
    Chip,
    Box,
    IconButton,
    Menu,
    MenuItem,
} from '@mui/material';
import {
    Search as SearchIcon,
    MoreVert as MoreIcon,
    Person as PersonIcon,
} from '@mui/icons-material';



export const HospitalPatientRecords: React.FC = () => {
    const [searchQuery, setSearchQuery] = React.useState('');
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const [patients, setPatients] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchPatients = async () => {
            try {
                // Get hospital data from localStorage
                const hospitalData = localStorage.getItem('hospitalData');
                if (!hospitalData) {
                    console.warn('No hospital data found in localStorage');
                    setLoading(false);
                    return;
                }

                const hospital = JSON.parse(hospitalData);
                const response = await fetch(`http://localhost:3001/medical-records/hospital/${hospital.id}`);
                const records = await response.json();

                // Extract unique patients from medical records
                const uniquePatients = records.reduce((acc: any[], record: any) => {
                    if (record.patient && !acc.find(p => p.id === record.patient.id)) {
                        acc.push({
                            id: record.patient.id,
                            name: record.patient.name,
                            gender: record.patient.gender || 'N/A',
                            dob: record.patient.dob || new Date(),
                            medicalHistory: [record.diagnosis],
                        });
                    }
                    return acc;
                }, []);

                setPatients(uniquePatients);
            } catch (error) {
                console.error('Failed to fetch patients:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchPatients();
    }, []);



    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const filteredPatients = patients.filter((patient) =>
        patient.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" bgcolor="white" p={2} borderRadius={3} border="1px solid #edf2f7" mb={4}>
                <Typography variant="h5" fontWeight="bold">Patient Records</Typography>
                <TextField
                    placeholder="Search patients by name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    size="small"
                    InputProps={{
                        startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                    }}
                    sx={{ minWidth: 300 }}
                />
            </Box>

            <Paper
                elevation={0}
                sx={{
                    p: 4,
                    border: '1px solid #edf2f7',
                    borderRadius: 3,
                    bgcolor: 'white'
                }}
            >
                <Grid container spacing={3}>
                    {loading ? (
                        <Grid size={12}>
                            <Typography align="center" color="text.secondary">Loading patients...</Typography>
                        </Grid>
                    ) : filteredPatients.length > 0 ? (
                        filteredPatients.map((patient) => (
                            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={patient.id}>
                                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                                    <CardContent>
                                        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                                            <Box display="flex" alignItems="center" gap={2}>
                                                <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48 }}>
                                                    {patient.name.split(' ').map((n: string) => n[0]).join('')}
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="h6" fontWeight="bold">
                                                        {patient.name}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        ID: {patient.id.split('-')[0]}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                            <IconButton size="small" onClick={handleMenuOpen}>
                                                <MoreIcon />
                                            </IconButton>
                                        </Box>
                                        <Box mt={2}>
                                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                                <PersonIcon fontSize="small" sx={{ verticalAlign: 'middle', mr: 0.5 }} />
                                                {patient.gender} • {new Date().getFullYear() - new Date(patient.dob).getFullYear()} years
                                            </Typography>
                                            {patient.medicalHistory && patient.medicalHistory.length > 0 && (
                                                <Box mt={1}>
                                                    {patient.medicalHistory.slice(0, 2).map((condition: string, idx: number) => (
                                                        <Chip
                                                            key={idx}
                                                            label={condition}
                                                            size="small"
                                                            sx={{ mr: 0.5, mt: 0.5 }}
                                                            variant="outlined"
                                                        />
                                                    ))}
                                                </Box>
                                            )}
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))
                    ) : (
                        <Grid size={12}>
                            <Typography align="center" color="text.secondary">No patient records found.</Typography>
                        </Grid>
                    )}
                </Grid>
            </Paper>

            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
                <MenuItem onClick={handleMenuClose}>View Details</MenuItem>
                <MenuItem onClick={handleMenuClose}>Edit</MenuItem>
                <MenuItem onClick={handleMenuClose}>Transfer</MenuItem>
            </Menu>
        </Container>
    );
};
