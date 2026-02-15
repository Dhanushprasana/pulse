import React, { useState } from 'react';
import {
    Box,
    Container,
    Typography,
    Stepper,
    Step,
    StepLabel,
    Button,
    Chip,
    TextField,
    Divider,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Paper,
    Alert,
    Grid,
    Avatar
} from '@mui/material';
import {
    Add as AddIcon,
    MedicalServices as MedicalIcon,
    Warning as WarningIcon,
    Info as InfoIcon,
    Check as CheckIcon
} from '@mui/icons-material';
import { Priority, Department } from '../../types';
import { API_URL } from '../../config/api';

const STEPS = ['Select Symptoms', 'Review & Analyze', 'AI Recommendation'];

const COMMON_SYMPTOMS = [
    'Chest pain', 'Shortness of breath', 'Headache', 'Fever', 'Cough',
    'Nausea', 'Vomiting', 'Dizziness', 'Abdominal pain', 'Fatigue',
    'Sore throat', 'Muscle pain', 'Joint pain', 'Rash', 'Palpitations'
];

// ---- Speech Recognition Setup ----
const SpeechRecognition =
  (window as any).SpeechRecognition ||
  (window as any).webkitSpeechRecognition;

const useSpeechToText = () => {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");

  const recognitionRef = React.useRef<any>(null);

  React.useEffect(() => {
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      let text = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        text += event.results[i][0].transcript;
      }
      setTranscript(text);
    };

    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
  }, []);

  const startListening = () => {
    recognitionRef.current?.start();
    setListening(true);
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  return { transcript, listening, startListening, stopListening };
};


export const SymptomCheck: React.FC = () => {
    const [activeStep, setActiveStep] = useState(0);
    const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
    const [description, setDescription] = useState('');
    const [mode, setMode] = useState<'discrete' | 'llm'>('discrete');
    const [isUploading, setIsUploading] = useState(false);
    const [showExtractedModal, setShowExtractedModal] = useState(false);
    const [extractedData, setExtractedData] = useState<any>(null);
    const [customSymptom, setCustomSymptom] = useState('');
    const [analysisResult, setAnalysisResult] = useState<{
        priority: Priority;
        department: Department;
        severity: string;
        recommendation: string;
        possibleConditions: string[];
        confidence?: number;
        confidenceLevel?: string;
        probabilityPerClass?: Record<string, number>;
        validation?: { valid: boolean; warnings?: string[] };
    } | null>(null);
    const [suggestedHospitals, setSuggestedHospitals] = useState<any[]>([]);
    const [isLoadingHospitals, setIsLoadingHospitals] = useState(false);
    const { transcript, listening, startListening, stopListening } = useSpeechToText();

    React.useEffect(() => {
    if (transcript) {
        setDescription(transcript);
    }
    }, [transcript]);



    const toggleSymptom = (symptom: string) => {
        setSelectedSymptoms(prev =>
            prev.includes(symptom) ? prev.filter(s => s !== symptom) : [...prev, symptom]
        );
    };

    const addCustomSymptom = () => {
        if (customSymptom && !selectedSymptoms.includes(customSymptom)) {
            setSelectedSymptoms(prev => [...prev, customSymptom]);
            setCustomSymptom('');
        }
    };

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch(`${API_URL}/triage/upload-doc`, {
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
            if (extractedData.symptoms) {
                setSelectedSymptoms(prev => Array.from(new Set([...prev, ...extractedData.symptoms])));
            }
            if (extractedData.vitals) {
                // Future: Populate vitals fields if we add them to the UI
                console.log('Extracted Vitals:', extractedData.vitals);
            }
            setShowExtractedModal(false);
        }
    };

    const handleAnalyze = async () => {
        setActiveStep(1);
        try {
            const payload: any = {
                patientId: null, // Removed hardcoded 'p1' to avoid UUID crash
            };

            if (mode === 'discrete') {
                // Synthetic ML Data Format
                const conditions = extractedData?.conditions || [];
                payload.symptoms = selectedSymptoms;
                payload.mlData = {
                    age: parseInt(extractedData?.age) || 30, // Use input age or default
                    gender: extractedData?.gender === 'Male' ? 1 : 0,
                    bp: parseInt(extractedData?.vitals?.bp?.split('/')[0]) || 120,
                    hr: extractedData?.vitals?.hr || 75,
                    temp: extractedData?.vitals?.temp || 37.0,
                    fever: selectedSymptoms.includes('Fever') || extractedData?.symptoms?.includes('Fever') ? 1 : 0,
                    cough: selectedSymptoms.includes('Cough') || extractedData?.symptoms?.includes('Cough') ? 1 : 0,
                    headache: selectedSymptoms.includes('Headache') || extractedData?.symptoms?.includes('Headache') ? 1 : 0,
                    chest_pain: selectedSymptoms.includes('Chest pain') || extractedData?.symptoms?.includes('Chest pain') ? 1 : 0,
                    shortness_of_breath: selectedSymptoms.includes('Shortness of breath') || extractedData?.symptoms?.includes('Shortness of breath') ? 1 : 0,
                    fatigue: selectedSymptoms.includes('Fatigue') || extractedData?.symptoms?.includes('Fatigue') ? 1 : 0,
                    diabetes: conditions.includes('Diabetes') ? 1 : 0,
                    hypertension: conditions.includes('Hypertension') ? 1 : 0,
                    asthma: conditions.includes('Asthma') ? 1 : 0,
                    heart_disease: conditions.includes('Heart Disease') ? 1 : 0
                };
            } else {
                payload.description = description;
            }

            const response = await fetch(`${API_URL}/triage/analyze`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            setAnalysisResult({
                priority: result.priority as Priority,
                department: result.department || Department.GENERAL,
                severity: result.priority,
                recommendation: result.suggestions.join('. '),
                possibleConditions: result.possibleConditions || [],
                confidence: result.confidence,
                confidenceLevel: result.confidenceLevel,
                probabilityPerClass: result.probabilityPerClass,
                validation: result.validation,
            });
            setActiveStep(2);

            // Fetch suggested hospitals based on department
            fetchSuggestedHospitals(result.department || Department.GENERAL);
        } catch (error) {
            console.error('Analysis failed', error);
        }
    };

    const fetchSuggestedHospitals = async (department: string) => {
        setIsLoadingHospitals(true);
        try {
            // In a real app, we'd also pass districtId from the user's profile
            const url = `${API_URL}/hospitals/suggest/by-dept?department=${encodeURIComponent(department)}`;
            const response = await fetch(url);
            const data = await response.json();
            setSuggestedHospitals(data);
        } catch (error) {
            console.error('Failed to fetch suggested hospitals', error);
        } finally {
            setIsLoadingHospitals(false);
        }
    };

    const handleReset = () => {
        setActiveStep(0);
        setSelectedSymptoms([]);
        setDescription('');
        setAnalysisResult(null);
    };

    const renderStepContent = (step: number) => {
        switch (step) {
            case 0:
                return (
                    <Box>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                            <Typography variant="h6">What symptoms are you experiencing?</Typography>
                            <Button
                                variant={mode === 'llm' ? 'contained' : 'outlined'}
                                color="secondary"
                                onClick={() => setMode(mode === 'llm' ? 'discrete' : 'llm')}
                                startIcon={<MedicalIcon />}
                                sx={{ borderRadius: 100 }}
                            >
                                {mode === 'llm' ? 'Use Tick Selection' : 'AI Generate (Type/Speak)'}
                            </Button>
                        </Box>

                        {mode === 'discrete' ? (
                            <>
                                <Box display="flex" gap={1} flexWrap="wrap" mb={4}>
                                    {COMMON_SYMPTOMS.map((symptom) => (
                                        <Chip
                                            key={symptom}
                                            label={symptom}
                                            onClick={() => toggleSymptom(symptom)}
                                            color={selectedSymptoms.includes(symptom) ? 'primary' : 'default'}
                                            variant={selectedSymptoms.includes(symptom) ? 'filled' : 'outlined'}
                                            sx={{ fontSize: '1rem', py: 2 }}
                                        />
                                    ))}
                                </Box>
                                <Box display="flex" gap={2} alignItems="center" mb={4}>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        placeholder="Add other symptoms..."
                                        value={customSymptom}
                                        onChange={(e) => setCustomSymptom(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && addCustomSymptom()}
                                    />
                                    <Button variant="outlined" startIcon={<AddIcon />} onClick={addCustomSymptom}>Add</Button>
                                </Box>

                                <Box mb={3}>
                                    <Typography variant="subtitle2" gutterBottom>Patient Details (Optional for AI Accuracy)</Typography>
                                    <Grid container spacing={2}>
                                        <Grid size={{ xs: 6 }}>
                                            <TextField
                                                label="Age"
                                                type="number"
                                                size="small"
                                                fullWidth
                                                value={extractedData?.age || ''}
                                                onChange={(e) => setExtractedData({ ...extractedData, age: e.target.value })}
                                                placeholder="30"
                                            />
                                        </Grid>
                                        <Grid size={{ xs: 12 }}>
                                            <Typography variant="caption" color="text.secondary" display="block" mb={1}>Chronic Conditions:</Typography>
                                            <Box display="flex" gap={1} flexWrap="wrap">
                                                {['Diabetes', 'Hypertension', 'Heart Disease', 'Asthma'].map((condition) => (
                                                    <Chip
                                                        key={condition}
                                                        label={condition}
                                                        size="small"
                                                        onClick={() => {
                                                            const currentConditions = extractedData?.conditions || [];
                                                            const newConditions = currentConditions.includes(condition)
                                                                ? currentConditions.filter((c: string) => c !== condition)
                                                                : [...currentConditions, condition];
                                                            setExtractedData({ ...extractedData, conditions: newConditions });
                                                        }}
                                                        color={extractedData?.conditions?.includes(condition) ? 'error' : 'default'}
                                                        variant={extractedData?.conditions?.includes(condition) ? 'filled' : 'outlined'}
                                                    />
                                                ))}
                                            </Box>
                                        </Grid>
                                    </Grid>
                                </Box>

                                <Divider sx={{ my: 3 }} />
                                <Box>
                                    <Typography variant="subtitle2" color="primary" gutterBottom>
                                        Have a medical report?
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
                                </Box>
                            </>
                        ) : (
                        <Box>
                            <Typography variant="body2" color="text.secondary" mb={2}>
                            Describe how you feel in your own words or speak. Pulse AI will interpret your symptoms.
                            </Typography>

                            <Box display="flex" gap={2}>
                            <TextField
                                fullWidth
                                multiline
                                rows={4}
                                placeholder="e.g., I've been feeling dizzy since morning and have a mild fever..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                sx={{ bgcolor: 'white' }}
                            />

                            <Button
                                variant={listening ? "contained" : "outlined"}
                                color={listening ? "error" : "primary"}
                                onClick={listening ? stopListening : startListening}
                                sx={{ minWidth: 120 }}
                            >
                                {listening ? "Stop 🎙️" : "Speak 🎤"}
                            </Button>
                            </Box>

                            {listening && (
                            <Typography variant="caption" color="success.main">
                                Listening... Speak now
                            </Typography>
                            )}
                        </Box>
                        )

                        }
                    </Box >
                );
            case 1:
                return (
                    <Box textAlign="center" py={4}>
                        <CircularProgress sx={{ mb: 2 }} />
                        <Typography variant="h6">Analyzing your symptoms with Pulse AI...</Typography>
                        <Typography variant="body2" color="text.secondary">This will take just a moment.</Typography>
                    </Box>
                );
            case 2:
                if (!analysisResult) return null;
                const isHigh = analysisResult.priority === Priority.RESUSCITATION || analysisResult.priority === Priority.EMERGENCY;
                const probData = analysisResult.probabilityPerClass || { Low: 0.33, Moderate: 0.34, High: 0.33 };
                const confColor = (analysisResult.confidenceLevel === 'high') ? 'success' : (analysisResult.confidenceLevel === 'medium') ? 'warning' : 'info';
                return (
                    <Box>
                        <Alert severity={isHigh ? 'error' : 'warning'} icon={isHigh ? <WarningIcon /> : <InfoIcon />} sx={{ mb: 2, borderRadius: 2 }}>
                            <Typography variant="subtitle1" fontWeight="bold">Pulse AI Assessment: {analysisResult.severity} Severity</Typography>
                            {analysisResult.recommendation}
                        </Alert>

                        {/* Confidence & Probability Section */}
                        <Paper variant="outlined" sx={{ p: 2, mb: 3, borderRadius: 2, bgcolor: '#f8fafc' }}>
                            <Typography variant="subtitle2" color="text.secondary" gutterBottom fontWeight="bold">PREDICTION CONFIDENCE & ACCURACY</Typography>
                            <Grid container spacing={2}>
                                <Grid size={{ xs: 12, sm: 4 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Chip
                                            label={`Confidence: ${(analysisResult.confidence ?? 0) * 100}%`}
                                            color={confColor as any}
                                            size="small"
                                            variant="filled"
                                        />
                                        <Chip
                                            label={analysisResult.confidenceLevel || 'N/A'}
                                            size="small"
                                            variant="outlined"
                                            sx={{ textTransform: 'capitalize' }}
                                        />
                                    </Box>
                                    {analysisResult.validation?.warnings?.length ? (
                                        <Typography variant="caption" color="warning.main" display="block" mt={0.5}>
                                            ⚠ Validation: {analysisResult.validation.warnings.join('; ')}
                                        </Typography>
                                    ) : null}
                                </Grid>
                                <Grid size={{ xs: 12, sm: 8 }}>
                                    <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>Probability per Risk Class</Typography>
                                    <Box display="flex" gap={1} flexWrap="wrap" alignItems="center">
                                        {Object.entries(probData).map(([label, pct]) => (
                                            <Box key={label} sx={{ flex: '1 1 100px', minWidth: 80 }}>
                                                <Box display="flex" justifyContent="space-between" mb={0.25}>
                                                    <Typography variant="caption">{label}</Typography>
                                                    <Typography variant="caption" fontWeight="bold">{(pct * 100).toFixed(1)}%</Typography>
                                                </Box>
                                                <Box
                                                    sx={{
                                                        height: 8,
                                                        bgcolor: 'action.hover',
                                                        borderRadius: 1,
                                                        overflow: 'hidden',
                                                    }}
                                                >
                                                    <Box
                                                        sx={{
                                                            width: `${pct * 100}%`,
                                                            height: '100%',
                                                            bgcolor: label === 'High' ? 'error.main' : label === 'Moderate' ? 'warning.main' : 'success.main',
                                                            transition: 'width 0.3s ease',
                                                        }}
                                                    />
                                                </Box>
                                            </Box>
                                        ))}
                                    </Box>
                                </Grid>
                            </Grid>
                        </Paper>

                        <Grid container spacing={3} mb={4}>
                            <Grid size={{ xs: 12, md: 5 }}>
                                <Typography variant="subtitle2" color="text.secondary" gutterBottom>AI ANALYSIS</Typography>
                                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                                    <Box display="flex" alignItems="center" gap={2} mb={2}>
                                        <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}><MedicalIcon sx={{ fontSize: 18 }} /></Avatar>
                                        <Box>
                                            <Typography variant="caption" color="text.secondary">Recommended Dept.</Typography>
                                            <Typography variant="subtitle1" fontWeight="bold">{analysisResult.department}</Typography>
                                        </Box>
                                    </Box>
                                    <Typography variant="caption" color="text.secondary" gutterBottom display="block">Potential Conditions</Typography>
                                    <Box display="flex" gap={0.5} flexWrap="wrap">
                                        {analysisResult.possibleConditions.map((cond: string, idx: number) => (
                                            <Chip key={idx} label={cond} size="small" variant="outlined" sx={{ bgcolor: 'white' }} />
                                        ))}
                                    </Box>
                                </Paper>
                            </Grid>
                            <Grid size={{ xs: 12, md: 7 }}>
                                <Typography variant="subtitle2" color="text.secondary" gutterBottom>SUGGESTED HOSPITALS (BY AVAILABILITY)</Typography>
                                {isLoadingHospitals ? (
                                    <Box display="flex" alignItems="center" justifyContent="center" height="100%" gap={2} p={4} border="1px dashed" borderColor="divider" borderRadius={1}>
                                        <CircularProgress size={20} />
                                        <Typography variant="body2">Searching...</Typography>
                                    </Box>
                                ) : suggestedHospitals.length > 0 ? (
                                    <Box display="flex" flexDirection="column" gap={1.5}>
                                        {suggestedHospitals.slice(0, 3).map((hosp) => (
                                            <Paper key={hosp.id} variant="outlined" sx={{ p: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <Box>
                                                    <Typography variant="subtitle2" fontWeight="bold">{hosp.name}</Typography>
                                                    <Typography variant="caption" color="text.secondary">{hosp.location}</Typography>
                                                </Box>
                                                <Chip
                                                    label={`${hosp.availableBeds} beds`}
                                                    size="small"
                                                    color="success"
                                                    sx={{ fontWeight: 'bold' }}
                                                />
                                            </Paper>
                                        ))}
                                    </Box>
                                ) : (
                                    <Alert severity="info" sx={{ py: 0 }}>No nearby hospitals with {analysisResult.department} services currently have beds.</Alert>
                                )}
                            </Grid>
                        </Grid>

                        <Box mt={4}>
                            <Typography variant="h6" gutterBottom>Next Steps</Typography>
                            <List>
                                <ListItem>
                                    <ListItemIcon><CheckIcon color="success" /></ListItemIcon>
                                    <ListItemText primary="Find the nearest hospital with an available bed." />
                                </ListItem>
                                <ListItem>
                                    <ListItemIcon><CheckIcon color="success" /></ListItemIcon>
                                    <ListItemText primary="Your assessment data has been saved to your profile for medical review." />
                                </ListItem>
                            </List>
                        </Box>
                    </Box>
                );
            default:
                return null;
        }
    };

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            <Box mb={4}>
                <Typography variant="h4" fontWeight="bold">AI Symptom Checker</Typography>
                <Typography variant="body1" color="text.secondary">Get immediate AI-driven medical assessment and recommendations.</Typography>
            </Box>
            <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: '1px solid #edf2f7' }}>
                <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                    {STEPS.map((label) => (
                        <Step key={label}>
                            <StepLabel>{label}</StepLabel>
                        </Step>
                    ))}
                </Stepper>

                <Box minHeight={200}>
                    {renderStepContent(activeStep)}
                </Box>

                <Box display="flex" justifyContent="flex-end" gap={2} mt={4}>
                    {activeStep === 0 && (
                        <Button
                            variant="contained"
                            color="secondary"
                            disabled={mode === 'discrete' ? selectedSymptoms.length === 0 : description.length < 10}
                            onClick={handleAnalyze}
                            sx={{ borderRadius: 100, px: 4 }}
                        >
                            Analyze Symptoms
                        </Button>
                    )}
                    {activeStep === 2 && (
                        <>
                            <Button onClick={handleReset} variant="outlined" sx={{ borderRadius: 100 }}>Start Over</Button>
                            <Button variant="contained" color="primary" sx={{ borderRadius: 100 }}>Find Hospitals</Button>
                        </>
                    )}
                </Box>
            </Paper>

            {/* Extracted Data Review Modal */}
            <Dialog open={showExtractedModal} onClose={() => setShowExtractedModal(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Review Extracted Information</DialogTitle>
                <DialogContent dividers>
                    <Alert severity="info" sx={{ mb: 2 }}>
                        Pulse AI has extracted the following from your report. Please verify for accuracy.
                    </Alert>

                    {extractedData && (
                        <Box>
                            <Typography variant="subtitle2" gutterBottom>Symptoms Detected:</Typography>
                            <Box display="flex" gap={1} flexWrap="wrap" mb={2}>
                                {extractedData.symptoms?.map((s: string) => (
                                    <Chip key={s} label={s} size="small" color="primary" />
                                ))}
                            </Box>

                            <Divider sx={{ my: 2 }} />

                            <Typography variant="subtitle2" gutterBottom>Vitals Detected:</Typography>
                            <List dense>
                                {extractedData.vitals?.bp && (
                                    <ListItem><ListItemText primary="Blood Pressure" secondary={extractedData.vitals.bp} /></ListItem>
                                )}
                                {extractedData.vitals?.hr && (
                                    <ListItem><ListItemText primary="Heart Rate" secondary={`${extractedData.vitals.hr} bpm`} /></ListItem>
                                )}
                                {extractedData.vitals?.temp && (
                                    <ListItem><ListItemText primary="Temperature" secondary={`${extractedData.vitals.temp} °C`} /></ListItem>
                                )}
                            </List>

                            {extractedData.diagnosis?.length > 0 && (
                                <>
                                    <Divider sx={{ my: 2 }} />
                                    <Typography variant="subtitle2" gutterBottom>Known Conditions:</Typography>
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
