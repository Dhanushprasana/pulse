import React from 'react';
import {
    Container,
    Typography,
    Box,
    Card,
    CardContent,
    Grid,
    Avatar,
    Chip,
    IconButton,
    TextField,
    InputAdornment,
    List,
    ListItem,
    ListItemAvatar,
    ListItemText,
    Paper,
    LinearProgress
} from '@mui/material';
import {
    Search as SearchIcon,
    Thermostat as HeatIcon,
    Air as AirIcon,
    NotificationsActive as AlertIcon,
    Groups as CohortIcon,
    NavigateNext as NextIcon
} from '@mui/icons-material';

const riskCohorts = [
    { id: 'C1', group: 'Asthma Vulnerability Group', condition: 'Respiratory', risk: 'High', climateTrigger: 'Poor Air Quality', count: 124, trend: 'Increasing' },
    { id: 'C2', group: 'Cardiovascular Risk Group', condition: 'CVD', risk: 'Critical', climateTrigger: 'Heatwave (Next 48h)', count: 85, trend: 'Severe' },
    { id: 'C3', group: 'Maternal Heat Sensitivity', condition: 'Maternal', risk: 'Moderate', climateTrigger: 'Humidity Spike', count: 210, trend: 'Stable' },
    { id: 'C4', group: 'Elderly Respiratory Cohort', condition: 'COPD', risk: 'High', climateTrigger: 'Pollen Surge', count: 56, trend: 'Monitoring' },
];

export const PatientMonitoring: React.FC = () => {
    return (
        <Container maxWidth="xl" sx={{ py: 4 }}>
            <Box mb={4}>
                <Typography variant="h4" fontWeight="bold">Climate-Vulnerable Cohort Monitoring</Typography>
                <Typography variant="body1" color="text.secondary">
                    Aggregated tracking of risk groups based on environmental forecast triggers. **(Anonymized Portal)**
                </Typography>
            </Box>

            <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 4 }}>
                    <Card variant="outlined" sx={{ height: '100%', borderRadius: 4 }}>
                        <CardContent>
                            <Box display="flex" alignItems="center" gap={1} mb={2}>
                                <AlertIcon color="error" />
                                <Typography variant="h6" fontWeight="bold">Regional Forecast Alerts</Typography>
                            </Box>
                            <Box sx={{ bgcolor: 'error.light', p: 2, borderRadius: 2, mb: 2, color: 'error.contrastText' }}>
                                <Box display="flex" alignItems="center" gap={1}>
                                    <HeatIcon />
                                    <Typography fontWeight="bold">Heatwave Warning</Typography>
                                </Box>
                                <Typography variant="body2">Temperatures projected to exceed 38°C in 48 hours. 12 high-risk cohorts identified for immediate prophylaxis.</Typography>
                            </Box>
                            <Box sx={{ bgcolor: 'warning.light', p: 2, borderRadius: 2, color: 'warning.contrastText' }}>
                                <Box display="flex" alignItems="center" gap={1}>
                                    <AirIcon />
                                    <Typography fontWeight="bold">Air Quality Alert</Typography>
                                </Box>
                                <Typography variant="body2">PM2.5 levels rising. Recommend regional health facility advisory for Asthma cohorts.</Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={{ xs: 12, md: 8 }}>
                    <Paper variant="outlined" sx={{ borderRadius: 4, overflow: 'hidden' }}>
                        <Box p={2} borderBottom="1px solid #edf2f7" display="flex" justifyContent="space-between" alignItems="center">
                            <Typography variant="h6" fontWeight="bold">Vulnerable Cohorts</Typography>
                            <TextField
                                size="small"
                                placeholder="Search cohorts..."
                                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
                            />
                        </Box>
                        <List disablePadding>
                            {riskCohorts.map((cohort) => (
                                <ListItem key={cohort.id} divider>
                                    <ListItemAvatar>
                                        <Avatar sx={{ bgcolor: cohort.risk === 'Critical' ? 'error.main' : 'warning.main' }}>
                                            <CohortIcon />
                                        </Avatar>
                                    </ListItemAvatar>
                                    <ListItemText
                                        primary={cohort.group}
                                        secondary={`${cohort.condition} • ${cohort.climateTrigger}`}
                                        primaryTypographyProps={{ fontWeight: 'bold' }}
                                    />
                                    <Box sx={{ width: 150, mr: 4 }}>
                                        <Typography variant="caption" color="text.secondary">Cohort Size: {cohort.count}</Typography>
                                        <LinearProgress
                                            variant="determinate"
                                            value={cohort.risk === 'Critical' ? 95 : 70}
                                            color={cohort.risk === 'Critical' ? 'error' : 'warning'}
                                            sx={{ height: 6, borderRadius: 3 }}
                                        />
                                    </Box>
                                    <Chip
                                        label={cohort.risk}
                                        color={cohort.risk === 'Critical' ? 'error' : 'warning'}
                                        size="small"
                                        sx={{ fontWeight: 'bold', mr: 2 }}
                                    />
                                    <IconButton size="small"><NextIcon /></IconButton>
                                </ListItem>
                            ))}
                        </List>
                    </Paper>
                </Grid>
            </Grid>
        </Container>
    );
};
