import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Paper,
    Box,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    Button,
    IconButton,
    LinearProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Grid,
    Divider,
} from '@mui/material';
import {
    Visibility as ViewIcon,
    Download as DownloadIcon,
    History as HistoryIcon,
    Person as DoctorIcon,
    CalendarToday as DateIcon,
} from '@mui/icons-material';
import { mockServices } from '../../data/mockData';
import type { MedicalRecord } from '../../types';

export const PatientRecords: React.FC = () => {
    const [records, setRecords] = useState<MedicalRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);

    useEffect(() => {
        const fetchRecords = async () => {
            try {
                // Get patient data from localStorage
                const patientData = localStorage.getItem('patientData');
                if (!patientData) {
                    console.warn('No patient data found in localStorage');
                    setLoading(false);
                    return;
                }

                const patient = JSON.parse(patientData);
                const response = await fetch(`http://localhost:3001/medical-records/patient/${patient.id}`);
                const data = await response.json();

                // Transform backend data to match frontend type
                const transformedData = data.map((record: any) => ({
                    id: record.id,
                    date: new Date(record.date).toLocaleDateString(),
                    diagnosis: record.diagnosis,
                    doctor: record.treatingDoctor || 'N/A',
                    treatment: record.notes || 'No treatment plan available',
                    medications: [], // Can be added to backend entity later
                    notes: record.notes || 'No notes available',
                }));

                setRecords(transformedData);
            } catch (error) {
                console.error('Failed to fetch medical records:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchRecords();
    }, []);

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Box>
                    <Typography variant="h4" fontWeight="bold">My Medical Records</Typography>
                    <Typography variant="body1" color="text.secondary">View and manage your health information.</Typography>
                </Box>
                <Button variant="outlined" startIcon={<HistoryIcon />}>View Audit Log</Button>
            </Box>

            {loading && <LinearProgress sx={{ mb: 2 }} />}

            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                <Table>
                    <TableHead sx={{ bgcolor: 'grey.50' }}>
                        <TableRow>
                            <TableCell>Date</TableCell>
                            <TableCell>Diagnosis</TableCell>
                            <TableCell>Treating Doctor</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {records.length === 0 && !loading ? (
                            <TableRow>
                                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                                    <Typography color="text.secondary">No medical records found.</Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            records.map((record) => (
                                <TableRow key={record.id} hover>
                                    <TableCell>
                                        <Box display="flex" alignItems="center" gap={1}>
                                            <DateIcon fontSize="small" color="action" />
                                            {record.date}
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight="bold">{record.diagnosis}</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Box display="flex" alignItems="center" gap={1}>
                                            <DoctorIcon fontSize="small" color="action" />
                                            {record.doctor}
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Chip label="Finalized" color="success" size="small" variant="outlined" />
                                    </TableCell>
                                    <TableCell align="right">
                                        <IconButton size="small" onClick={() => setSelectedRecord(record)}><ViewIcon /></IconButton>
                                        <IconButton size="small" color="primary"><DownloadIcon /></IconButton>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Record Detail Dialog */}
            <Dialog open={Boolean(selectedRecord)} onClose={() => setSelectedRecord(null)} maxWidth="md" fullWidth>
                {selectedRecord && (
                    <>
                        <DialogTitle sx={{ fontWeight: 'bold' }}> Medical Record Details - {selectedRecord.date}</DialogTitle>
                        <Divider />
                        <DialogContent>
                            <Grid container spacing={3}>
                                <Grid size={{ xs: 12 }}>
                                    <Typography variant="subtitle2" color="text.secondary">DIAGNOSIS</Typography>
                                    <Typography variant="h6" color="primary" gutterBottom>{selectedRecord.diagnosis}</Typography>
                                </Grid>
                                <Grid size={{ xs: 12 }}>
                                    <Typography variant="subtitle2" color="text.secondary">TREATMENT PLAN</Typography>
                                    <Typography variant="body1" gutterBottom>{selectedRecord.treatment}</Typography>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <Typography variant="subtitle2" color="text.secondary">MEDICATIONS</Typography>
                                    <Box display="flex" gap={1} flexWrap="wrap" mt={1}>
                                        {selectedRecord.medications.map((med, idx) => (
                                            <Chip key={idx} label={med} size="small" color="info" variant="outlined" />
                                        ))}
                                    </Box>
                                </Grid>
                                <Grid size={{ xs: 12 }}>
                                    <Typography variant="subtitle2" color="text.secondary">DOCTOR'S NOTES</Typography>
                                    <Typography variant="body2" sx={{ fontStyle: 'italic', bgcolor: 'grey.50', p: 2, borderRadius: 1 }}>
                                        {selectedRecord.notes}
                                    </Typography>
                                </Grid>
                            </Grid>
                        </DialogContent>
                        <DialogActions sx={{ p: 3 }}>
                            <Button onClick={() => setSelectedRecord(null)}>Close</Button>
                            <Button variant="contained" startIcon={<DownloadIcon />}>Download PDF</Button>
                        </DialogActions>
                    </>
                )}
            </Dialog>
        </Container>
    );
};
