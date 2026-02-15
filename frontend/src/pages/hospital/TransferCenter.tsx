import React from 'react';
import {
    Container,
    Typography,
    Paper,
    Tabs,
    Tab,
    Box,
    Card,
    CardContent,
    Chip,
    Button,
    Alert,
} from '@mui/material';
import {
    CompareArrows as TransferIcon,
    CheckCircle as ApproveIcon,
    Cancel as RejectIcon,
} from '@mui/icons-material';
import { mockTransfers, mockHospitals } from '../../data/mockData';
import { TransferStatus } from '../../types';

interface TabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
}

function TabPanel(props: TabPanelProps) {
    const { children, value, index, ...other } = props;
    return (
        <div role="tabpanel" hidden={value !== index} {...other}>
            {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
        </div>
    );
}

export const TransferCenter: React.FC = () => {
    const [tabValue, setTabValue] = React.useState(0);
    const [outgoingTransfers, setOutgoingTransfers] = React.useState<any[]>([]);
    const [incomingTransfers, setIncomingTransfers] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchTransfers = async () => {
            try {
                // Get hospital data from localStorage
                const hospitalData = localStorage.getItem('hospitalData');
                if (!hospitalData) {
                    console.warn('No hospital data found in localStorage');
                    setLoading(false);
                    return;
                }

                const hospital = JSON.parse(hospitalData);

                // Fetch outgoing transfers
                const outgoingResponse = await fetch(`http://localhost:3001/transfers/hospital/${hospital.id}?direction=outgoing`);
                const outgoing = await outgoingResponse.json();
                setOutgoingTransfers(outgoing);

                // Fetch incoming transfers
                const incomingResponse = await fetch(`http://localhost:3001/transfers/hospital/${hospital.id}?direction=incoming`);
                const incoming = await incomingResponse.json();
                setIncomingTransfers(incoming);
            } catch (error) {
                console.error('Failed to fetch transfers:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchTransfers();
    }, []);

    const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
        setTabValue(newValue);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case TransferStatus.APPROVED:
                return 'success';
            case TransferStatus.PENDING:
                return 'warning';
            case TransferStatus.REJECTED:
                return 'error';
            default:
                return 'default';
        }
    };

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" bgcolor="white" p={2} borderRadius={3} border="1px solid #edf2f7" mb={4}>
                <Typography variant="h5" fontWeight="bold">Transfer Center</Typography>
                <Typography variant="body2" color="text.secondary">Manage inter-hospital patient transfers</Typography>
            </Box>

            <Tabs
                value={tabValue}
                onChange={handleTabChange}
                sx={{
                    borderColor: 'divider',
                    bgcolor: 'white',
                    px: 2,
                    borderTopLeftRadius: 12,
                    borderTopRightRadius: 12,
                    border: '1px solid #edf2f7',
                    borderBottom: 'none'
                }}
            >
                <Tab label={`Outgoing (${outgoingTransfers.length})`} />
                <Tab label={`Incoming (${incomingTransfers.length})`} />
            </Tabs>

            <Paper elevation={0} sx={{ border: '1px solid #edf2f7', borderTop: 'none', borderBottomLeftRadius: 12, borderBottomRightRadius: 12 }}>


                <TabPanel value={tabValue} index={0}>
                    <Box sx={{ p: 3 }}>
                        {outgoingTransfers.length === 0 ? (
                            <Typography color="text.secondary">No outgoing transfers</Typography>
                        ) : (
                            outgoingTransfers.map((transfer) => (
                                <Card key={transfer.id} variant="outlined" sx={{ mb: 2 }}>
                                    <CardContent>
                                        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                                            <Box flex={1}>
                                                <Box display="flex" alignItems="center" gap={1} mb={1}>
                                                    <TransferIcon color="primary" />
                                                    <Typography variant="h6" fontWeight="bold">
                                                        {transfer.patient?.name}
                                                    </Typography>
                                                    <Chip
                                                        label={transfer.status}
                                                        color={getStatusColor(transfer.status)}
                                                        size="small"
                                                    />
                                                </Box>
                                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                                    <strong>To:</strong> {mockHospitals.find(h => h.id === transfer.toHospitalId)?.name}
                                                </Typography>
                                                <Typography variant="body2" gutterBottom>
                                                    <strong>Reason:</strong> {transfer.reason}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    Requested by {transfer.requestedBy} on {new Date(transfer.requestedAt).toLocaleString()}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </Box>
                </TabPanel>

                <TabPanel value={tabValue} index={1}>
                    <Box sx={{ p: 3 }}>
                        {incomingTransfers.length === 0 ? (
                            <Typography color="text.secondary">No incoming transfers</Typography>
                        ) : (
                            incomingTransfers.map((transfer) => (
                                <Card key={transfer.id} variant="outlined" sx={{ mb: 2 }}>
                                    <CardContent>
                                        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                                            <Box flex={1}>
                                                <Box display="flex" alignItems="center" gap={1} mb={1}>
                                                    <TransferIcon color="secondary" />
                                                    <Typography variant="h6" fontWeight="bold">
                                                        {transfer.patient?.name}
                                                    </Typography>
                                                    <Chip
                                                        label={transfer.status}
                                                        color={getStatusColor(transfer.status)}
                                                        size="small"
                                                    />
                                                    {transfer.urgency === 'High' && (
                                                        <Chip label="Urgent" color="error" size="small" />
                                                    )}
                                                </Box>
                                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                                    <strong>From:</strong> {mockHospitals.find(h => h.id === transfer.fromHospitalId)?.name}
                                                </Typography>
                                                <Typography variant="body2" gutterBottom>
                                                    <strong>Reason:</strong> {transfer.reason}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    Requested by {transfer.requestedBy} on {new Date(transfer.requestedAt).toLocaleString()}
                                                </Typography>
                                                {transfer.urgency === 'High' && (
                                                    <Alert severity="warning" sx={{ mt: 2 }}>
                                                        This is an urgent transfer request. Please respond promptly.
                                                    </Alert>
                                                )}
                                            </Box>
                                            {transfer.status === TransferStatus.PENDING && (
                                                <Box display="flex" gap={1}>
                                                    <Button
                                                        variant="contained"
                                                        startIcon={<ApproveIcon />}
                                                        color="secondary"
                                                        size="small"
                                                        sx={{ borderRadius: 100 }}
                                                    >
                                                        Accept
                                                    </Button>
                                                    <Button
                                                        variant="outlined"
                                                        startIcon={<RejectIcon />}
                                                        color="error"
                                                        size="small"
                                                        sx={{ borderRadius: 100 }}
                                                    >
                                                        Reject
                                                    </Button>
                                                </Box>
                                            )}
                                        </Box>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </Box>
                </TabPanel>
            </Paper>
        </Container>
    );
};
