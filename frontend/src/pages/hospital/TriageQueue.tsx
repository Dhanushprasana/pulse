import React, { useState, useEffect, useMemo } from 'react';
import {
    Container,
    Typography,
    Paper,
    Box,
    Grid,
    Card,
    CardContent,
    Chip,
    Button,
    IconButton,
    LinearProgress,
    Divider,
    TextField,
} from '@mui/material';
import {
    Public as ClimateIcon,
    ChevronLeft as LeftIcon,
    ChevronRight as RightIcon,
    CalendarToday as TodayIcon,
    LocalHospital as EmergencyIcon,
    Warning as UrgentIcon,
    VerifiedUser as RoutineIcon,
    Search as SearchIcon,
} from '@mui/icons-material';

import { API_URL } from '../../config/api';

type TriagePatient = {
    id: string;
    name: string;
    age: number;
    gender: string;
    priority: 'Emergency' | 'Urgent' | 'Routine';
    symptoms: string[];
    checkInTime: string;
    status: 'Pending' | 'In Progress' | 'Completed';
    vitals?: {
        temperature?: number;
        heartRate?: number;
        bloodPressure?: string;
    };
};

export const TriageQueue: React.FC = () => {
    const [patientQueue, setPatientQueue] = useState<TriagePatient[]>([]);
    const [queueLoading, setQueueLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [hospitalId, setHospitalId] = useState<string>('');

    const [selectedDate, setSelectedDate] = useState<string>(() => {
        const today = new Date();
        return today.toISOString().split('T')[0];
    });

    // Load hospital data from localStorage
    useEffect(() => {
        const stored = localStorage.getItem('hospitalData');
        if (stored) {
            try {
                const hospital = JSON.parse(stored);
                setHospitalId(hospital.id || '');
            } catch (_) {}
        }
    }, []);

    // Load patient queue
    useEffect(() => {
        if (!hospitalId) return;
        setQueueLoading(true);

        fetch(`${API_URL}/triage/hospital/${hospitalId}/queue`)
            .then((r) => r.ok ? r.json() : [])
            .then((data) => {
                const normalized: TriagePatient[] = (data || []).map((p: any) => ({
                    id: p.id,
                    name: p.patient?.name || 'Unknown',
                    age: p.patient?.dob ? new Date().getFullYear() - new Date(p.patient.dob).getFullYear() : 0,
                    gender: p.patient?.gender === 'Female' ? 'F' : 'M',
                    priority:
                        p.priority.includes('Emergency') ? 'Emergency' :
                        p.priority.includes('Urgent') ? 'Urgent' :
                        'Routine',
                    symptoms: p.symptoms || [],
                    checkInTime: p.createdAt,
                    status: p.status as 'Pending' | 'In Progress' | 'Completed',
                    vitals: p.vitals || undefined,
                }));
                setPatientQueue(normalized);
            })
            .catch(() => setPatientQueue([]))
            .finally(() => setQueueLoading(false));
    }, [hospitalId]);

    // Filter patients by search query
    const filteredPatients = useMemo(() => {
        return patientQueue.filter((p) =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.symptoms.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()))
        );
    }, [patientQueue, searchQuery]);

    // Group patients by priority
    const patientsByPriority = useMemo(() => ({
        Emergency: filteredPatients.filter((p) => p.priority === 'Emergency'),
        Urgent: filteredPatients.filter((p) => p.priority === 'Urgent'),
        Routine: filteredPatients.filter((p) => p.priority === 'Routine'),
    }), [filteredPatients]);

    const formattedDateLabel = new Date(selectedDate).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });

    // Symptoms considered temperature-related
    const tempSymptoms = ['fever', 'cold', 'cough', 'flu', 'chills'];

    return (
        <Container maxWidth="xl" sx={{ py: 4 }}>
            {/* Header & Date Navigation */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Box>
                    <Typography variant="h4" fontWeight="bold">Triage Queue</Typography>
                    <Typography variant="body1" color="text.secondary">Real-time patient triage information</Typography>
                </Box>

                <Paper elevation={0} sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 0.5, border: '1px solid #edf2f7', borderRadius: 2 }}>
                    <IconButton size="small"><LeftIcon /></IconButton>
                    <Box sx={{ minWidth: 160, textAlign: 'center', cursor: 'pointer' }}>
                        <Typography variant="subtitle2" fontWeight="bold">{formattedDateLabel}</Typography>
                    </Box>
                    <IconButton size="small"><RightIcon /></IconButton>
                    <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
                    <IconButton size="small" color="primary"><TodayIcon /></IconButton>
                </Paper>
            </Box>

            {/* Search Bar */}
            <Paper elevation={0} sx={{ mb: 3, border: '1px solid #edf2f7', borderRadius: 2 }}>
                <Box sx={{ p: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
                    <SearchIcon color="action" />
                    <TextField
                        placeholder="Search patients, symptoms..."
                        variant="standard"
                        fullWidth
                        InputProps={{ disableUnderline: true }}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        sx={{ '& input::placeholder': { opacity: 0.6 } }}
                    />
                </Box>
            </Paper>

            {/* Patient Queue */}
            {queueLoading ? <LinearProgress /> : (
                Object.entries(patientsByPriority).map(([priority, patients]) => {
                    if (!patients.length) return null;
                    const iconProps = {
                        Emergency: { icon: EmergencyIcon, color: 'error', label: 'Emergency' },
                        Urgent: { icon: UrgentIcon, color: 'warning', label: 'General Medicine' },
                        Routine: { icon: RoutineIcon, color: 'success', label: 'Routine' },
                    };
                    const { icon: Icon, color, label } = iconProps[priority as keyof typeof iconProps];

                    return (
                        <Box key={priority} sx={{ mb: 4 }}>
                            <Typography variant="h6" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, color: color + '.main' }}>
                                <Icon /> {label} <Chip label={patients.length} size="small" />
                            </Typography>
                            <Box sx={{ pl: 2, borderLeft: `4px solid ${color}.main` }}>
                                {patients.map((p) => {
                                    const checkInDate = new Date(p.checkInTime);
                                    const now = new Date();
                                    const waitMinutes = Math.floor((now.getTime() - checkInDate.getTime()) / 60000);

                                    // Check if patient has temperature-related symptoms
                                    const hasTempSymptom = p.symptoms.some(s => tempSymptoms.includes(s.toLowerCase()));

                                    return (
                                        <Card key={p.id} sx={{ mb: 2, borderLeft: `4px solid ${color}.main`, '&:hover': { boxShadow: 3 } }}>
                                            <CardContent>
                                                <Box display="flex" justifyContent="space-between" alignItems="start">
                                                    <Box display="flex" gap={2} flex={1}>
                                                        <Box sx={{ width: 48, height: 48, borderRadius: '50%', bgcolor: color + '.light', display: 'flex', alignItems: 'center', justifyContent: 'center', color: color + '.main', fontWeight: 'bold', fontSize: 20 }}>
                                                            {p.name.charAt(0)}
                                                        </Box>
                                                        <Box flex={1}>
                                                            <Typography variant="h6" fontWeight="bold">{p.name}</Typography>
                                                            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>Age: {p.age} • Gender: {p.gender}</Typography>
                                                            <Box display="flex" gap={1} flexWrap="wrap" sx={{ mb: 1 }}>
                                                                {p.symptoms.map((s) => <Typography key={s} variant="caption" sx={{ bgcolor: '#f0f0f0', px: 1, py: 0.5, borderRadius: 1 }}>{s}</Typography>)}
                                                            </Box>
                                                            {hasTempSymptom && (
                                                                <Button size="small" startIcon={<ClimateIcon />} sx={{ mt: 1 }} component="a" href={`/climate/dashboard?patient=${p.id}`} target="_blank">
                                                                    View Climate
                                                                </Button>
                                                            )}
                                                        </Box>
                                                    </Box>
                                                    <Box sx={{ textAlign: 'right', minWidth: 120 }}>
                                                        <Typography variant="caption" display="block" color="text.secondary">{checkInDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Typography>
                                                        <Chip label={`${priority} (${waitMinutes} mins)`} size="small" color={color as any} variant="outlined" sx={{ mb: 1, display: 'block' }} />
                                                        <Chip label={p.status} size="small" variant="filled" color={p.status === 'In Progress' ? 'info' : 'default'} />
                                                    </Box>
                                                </Box>
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                            </Box>
                        </Box>
                    );
                })
            )}
        </Container>
    );
};
