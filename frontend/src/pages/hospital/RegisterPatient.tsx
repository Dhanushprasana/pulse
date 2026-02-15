import React, { useState } from 'react';
import {
    Container,
    Typography,
    Paper,
    Stepper,
    Step,
    StepLabel,
    Button,
    Box,
    Grid,
    TextField,
    MenuItem,
    Alert,
    FormControlLabel,
    Checkbox,
    Divider,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    CircularProgress,
} from '@mui/material';
import { MedicalServices as MedicalIcon } from '@mui/icons-material';
import { Gender } from '../../types';

const STEPS = ['Personal Info', 'Medical Details', 'Emergency Contact', 'Review'];

export const RegisterPatient: React.FC = () => {
    const [activeStep, setActiveStep] = useState(0);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        dob: '',
        gender: Gender.MALE,
        phone: '',
        address: '',
        medicalHistory: '',
        allergies: '',
        emergencyName: '',
        emergencyPhone: '',
        relationship: '',
        consent: false,
    });
    const [isUploading, setIsUploading] = useState(false);
    const [showExtractedModal, setShowExtractedModal] = useState(false);
    const [extractedData, setExtractedData] = useState<any>(null);

    const [error, setError] = useState<string | null>(null);

    const handleNext = () => {
        if (activeStep === STEPS.length - 1) {
            handleSubmit();
        } else {
            setActiveStep((prev) => prev + 1);
        }
    };

    const handleBack = () => setActiveStep((prev) => prev - 1);

    const handleSubmit = async () => {
        setError(null);
        setIsUploading(true); // Reuse loading state
        try {
            // 1. Create Patient
            const hospitalDataStr = localStorage.getItem('hospitalData');
            const hospitalId = hospitalDataStr ? JSON.parse(hospitalDataStr).id : null;

            const patientData = {
                ...formData,
                hospitalId,
                password: 'PulsePatient123' // Default password
            };

            const patientResponse = await fetch('http://localhost:3001/patients/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(patientData)
            });

            if (!patientResponse.ok) {
                const err = await patientResponse.json();
                throw new Error(err.message || 'Failed to register patient');
            }

            const patient = await patientResponse.json();

            // 2. Create Initial Medical Record linked to Hospital
            if (hospitalId) {
                const recordData = {
                    patientId: patient.id,
                    hospitalId: hospitalId,
                    diagnosis: formData.medicalHistory || 'New Registration',
                    notes: `Allergies: ${formData.allergies}`,
                    date: new Date(),
                    status: 'Active',
                    treatingDoctor: 'Triage Nurse' // Default
                };

                await fetch('http://localhost:3001/medical-records', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(recordData)
                });
            }

            setActiveStep((prev) => prev + 1);
        } catch (err: any) {
            console.error('Registration error:', err);
            setError(err.message);
        } finally {
            setIsUploading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('http://localhost:3001/triage/upload-doc', {
                method: 'POST',
                body: formData,
            });
            const data = await response.json();
            setExtractedData(data);
            setShowExtractedModal(true);
        } catch (error) {
            console.error('File upload failed', error);
        } finally {
            setIsUploading(false);
        }
    };

    const handleApproveExtracted = () => {
        if (extractedData) {
            setFormData(prev => ({
                ...prev,
                name: extractedData.name || prev.name,
                dob: extractedData.dob || prev.dob,
                gender: extractedData.gender || prev.gender,
                medicalHistory: extractedData.diagnosis?.join(', ') || prev.medicalHistory,
            }));
            setShowExtractedModal(false);
        }
    };

    const renderStepContent = (step: number) => {
        switch (step) {
            case 0:
                return (
                    <Grid container spacing={3}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField fullWidth label="Full Name" name="name" value={formData.name} onChange={handleChange} required />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField fullWidth label="Email Address" name="email" value={formData.email} onChange={handleChange} type="email" required />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField fullWidth label="Date of Birth" name="dob" value={formData.dob} onChange={handleChange} type="date" InputLabelProps={{ shrink: true }} required />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField fullWidth select label="Gender" name="gender" value={formData.gender} onChange={handleChange} required>
                                {Object.values(Gender).map((option) => (
                                    <MenuItem key={option} value={option}>{option}</MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField fullWidth label="Phone Number" name="phone" value={formData.phone} onChange={handleChange} required />
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                            <TextField fullWidth label="Home Address" name="address" value={formData.address} onChange={handleChange} multiline rows={2} required />
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                            <Divider sx={{ my: 2 }} />
                            <Typography variant="subtitle2" color="primary" gutterBottom>
                                Auto-fill with Medical Report?
                            </Typography>
                            <Button
                                variant="outlined"
                                component="label"
                                fullWidth
                                disabled={isUploading}
                                startIcon={isUploading ? <CircularProgress size={20} /> : <MedicalIcon />}
                                sx={{
                                    py: 2,
                                    borderStyle: 'dashed',
                                    borderWidth: 2,
                                    borderColor: 'divider',
                                    '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover', borderStyle: 'dashed' }
                                }}
                            >
                                {isUploading ? 'Extracting Data...' : 'Upload EHR/EMR Document (PDF or Image)'}
                                <input type="file" hidden accept=".pdf,image/*" onChange={handleFileUpload} />
                            </Button>
                        </Grid>
                    </Grid>
                );
            case 1:
                return (
                    <Grid container spacing={3}>
                        <Grid size={{ xs: 12 }}>
                            <TextField fullWidth label="Medical History (Comma separated)" name="medicalHistory" value={formData.medicalHistory} onChange={handleChange} multiline rows={3} placeholder="e.g., Hypertension, Diabetes" />
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                            <TextField fullWidth label="Allergies (Comma separated)" name="allergies" value={formData.allergies} onChange={handleChange} multiline rows={2} placeholder="e.g., Penicillin, Peanuts" />
                        </Grid>
                    </Grid>
                );
            case 2:
                return (
                    <Grid container spacing={3}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField fullWidth label="Contact Name" name="emergencyName" value={formData.emergencyName} onChange={handleChange} required />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField fullWidth label="Contact Phone" name="emergencyPhone" value={formData.emergencyPhone} onChange={handleChange} required />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField fullWidth label="Relationship" name="relationship" value={formData.relationship} onChange={handleChange} required />
                        </Grid>
                    </Grid>
                );
            case 3:
                return (
                    <Box>
                        <Typography variant="h6" gutterBottom>Review Patient Information</Typography>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 6 }}><Typography variant="body2" color="text.secondary">Name:</Typography><Typography variant="body1">{formData.name}</Typography></Grid>
                            <Grid size={{ xs: 6 }}><Typography variant="body2" color="text.secondary">DOB:</Typography><Typography variant="body1">{formData.dob}</Typography></Grid>
                            <Grid size={{ xs: 12 }}><Divider sx={{ my: 1 }} /></Grid>
                            <Grid size={{ xs: 12 }}>
                                <FormControlLabel
                                    control={<Checkbox name="consent" checked={formData.consent} onChange={handleChange} color="primary" />}
                                    label="I confirm all information is correct and the patient has provided medical consent."
                                />
                            </Grid>
                        </Grid>
                    </Box>
                );
            default:
                return null;
        }
    };

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            <Box mb={4}>
                <Typography variant="h4" fontWeight="bold">Register New Patient</Typography>
                <Typography variant="body1" color="text.secondary">Fill in the details to create a new patient record.</Typography>
            </Box>
            <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: '1px solid #edf2f7' }}>
                {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
                <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                    {STEPS.map((label) => (
                        <Step key={label}>
                            <StepLabel>{label}</StepLabel>
                        </Step>
                    ))}
                </Stepper>

                {activeStep === STEPS.length ? (
                    <Box textAlign="center" py={4}>
                        <Alert severity="success" sx={{ mb: 3 }}>Patient registration successfully submitted!</Alert>
                        <Typography variant="body1" gutterBottom>The patient record has been created and will appear in the hospital management system.</Typography>
                        <Button variant="contained" onClick={() => setActiveStep(0)} sx={{ mt: 3 }}>Register Another Patient</Button>
                    </Box>
                ) : (
                    <>
                        <Box minHeight={300}>
                            {renderStepContent(activeStep)}
                        </Box>
                        <Box display="flex" justifyContent="flex-end" gap={2} mt={4}>
                            <Button disabled={activeStep === 0} onClick={handleBack} variant="outlined" sx={{ borderRadius: 100 }}>Back</Button>
                            <Button
                                variant="contained"
                                color="secondary"
                                onClick={handleNext}
                                disabled={activeStep === 3 && !formData.consent}
                                sx={{ borderRadius: 100, px: 4 }}
                            >
                                {activeStep === STEPS.length - 1 ? 'Submit Registration' : 'Next Step'}
                            </Button>
                        </Box>
                    </>
                )}
            </Paper>

            {/* Extracted Data Review Modal */}
            <Dialog open={showExtractedModal} onClose={() => setShowExtractedModal(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Review Extracted Information</DialogTitle>
                <DialogContent dividers>
                    <Alert severity="info" sx={{ mb: 2 }}>
                        Pulse AI has extracted the following from the document. Please verify for accuracy.
                    </Alert>

                    {extractedData && (
                        <Box>
                            <Grid container spacing={2}>
                                {extractedData.name && (
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <Typography variant="subtitle2">Name:</Typography>
                                        <Typography variant="body1">{extractedData.name}</Typography>
                                    </Grid>
                                )}
                                {extractedData.dob && (
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <Typography variant="subtitle2">DOB:</Typography>
                                        <Typography variant="body1">{extractedData.dob}</Typography>
                                    </Grid>
                                )}
                                {extractedData.gender && (
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <Typography variant="subtitle2">Gender:</Typography>
                                        <Typography variant="body1">{extractedData.gender}</Typography>
                                    </Grid>
                                )}
                            </Grid>

                            {extractedData.diagnosis?.length > 0 && (
                                <>
                                    <Divider sx={{ my: 2 }} />
                                    <Typography variant="subtitle2" gutterBottom>Known Conditions / History:</Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {extractedData.diagnosis.join(', ')}
                                    </Typography>
                                </>
                            )}
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShowExtractedModal(false)}>Cancel</Button>
                    <Button onClick={handleApproveExtracted} variant="contained" color="primary">
                        Confirm & Auto-fill
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};
