import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    Container,
    Typography,
    Box,
    Grid,
    Paper,
    Card,
    CardContent,
    Chip,
    Avatar,
    LinearProgress,
    Slider,
    Select,
    MenuItem,
    FormControl,
    InputLabel
} from '@mui/material';
import Chart from 'react-apexcharts';
import { MapContainer, TileLayer, CircleMarker, Popup, GeoJSON } from 'react-leaflet';
import {
    Assessment as AnalyticsIcon,
    Thermostat as TempIcon,
    CloudQueue as PrecipIcon,
    CalendarMonth as CalendarIcon,
    Place as PlaceIcon,
    ShowChart as ChartIcon,
    NotificationsActive as AlertIcon,
    TrendingUp as ForecastIcon,
} from '@mui/icons-material';
import { API_URL } from '../../config/api';

/**
 * Climate x Health Dashboard
 * Consolidated view with real-time alerts and spatial risk data.
 * Cache-bust: 1.0.1
 */

// Interfaces based on Backend Data
interface District {
    id: string;
    name: string;
    lat: number;
    lng: number;
}

interface ClimateMetric {
    id: string;
    date: string;
    temperature: number;
    rainfall: number;
    humidity: number;
    risks: {
        DENGUE: number;
        MALARIA: number;
        CHOLERA: number;
        ASTHMA: number;
        HEAT_STROKE: number;
        [key: string]: number;
    };
    district: District;
}

interface ClimateAlert {
    id: string;
    type: 'HEATWAVE' | 'RAINFALL' | 'AIR_QUALITY';
    severity: 'Critical' | 'High' | 'Moderate';
    title: string;
    location: string;
    description: string;
    value: number;
    unit: string;
}

export const ClimateManagerDashboard: React.FC = () => {
    const [searchParams] = useSearchParams();
    const filterDistrict = searchParams.get('district');
    const filterDate = searchParams.get('date');

    const [metrics, setMetrics] = useState<ClimateMetric[]>([]);
    const [loading, setLoading] = useState(true);
    const [geoJsonData, setGeoJsonData] = useState<any>(null);
    const [triageForecast, setTriageForecast] = useState<any>(null);
    const [forecastLoading, setForecastLoading] = useState(false);
    const [forecastDays, setForecastDays] = useState(15);

    // Timeline Filter State
    const [selectedIndicator, setSelectedIndicator] = useState('temperature');
    const [selectedDistrict, setSelectedDistrict] = useState<string>(() => (filterDistrict && filterDistrict.trim()) ? filterDistrict : 'All');
    const [dateRange, setDateRange] = useState<number[]>([0, 0]);
    const [availableDates, setAvailableDates] = useState<string[]>([]);
    const [alerts, setAlerts] = useState<ClimateAlert[]>([]);

    useEffect(() => {
        if (metrics.length > 0) {
            const dates = Array.from(new Set(metrics.map(m => m.date.substring(0, 7)))).sort();
            setAvailableDates(dates);
            if (dateRange[0] === 0 && dateRange[1] === 0) {
                setDateRange([0, dates.length - 1]);
            }
        }
    }, [metrics, dateRange]);

    const handleDateRangeChange = (_: any, newValue: number | number[]) => {
        setDateRange(newValue as number[]);
    };

    const formatDateLabel = (index: number) => {
        if (!availableDates.length) return '';
        const dateStr = availableDates[Math.min(index, availableDates.length - 1)];
        const date = new Date(dateStr + '-01');
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [metricsRes, geoRes, alertsRes] = await Promise.all([
                    fetch(`${API_URL}/climate/districts/latest`),
                    fetch('/tamil_nadu_districts.geojson'),
                    fetch(`${API_URL}/climate/alerts`)
                ]);

                const metricsData = await metricsRes.json();
                setMetrics(metricsData);

                if (geoRes.ok) {
                    const geoData = await geoRes.json();
                    setGeoJsonData(geoData);
                }

                if (alertsRes.ok) {
                    const alertsData = await alertsRes.json();
                    setAlerts(alertsData);
                }
            } catch (error) {
                console.error('Failed to fetch climate data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        setForecastLoading(true);
        fetch(`${API_URL}/climate/forecast-triage?days=${forecastDays}`)
            .then((r) => r.ok ? r.json() : null)
            .then(setTriageForecast)
            .catch(() => setTriageForecast(null))
            .finally(() => setForecastLoading(false));
    }, [forecastDays]);

    const avgTemp = metrics.length ? (metrics.reduce((acc, m) => acc + (m.temperature || 0), 0) / metrics.length).toFixed(1) : '--';
    const avgPrecip = metrics.length ? (metrics.reduce((acc, m) => acc + (m.rainfall || 0), 0) / metrics.length).toFixed(1) : '--';

    const filteredMetrics = metrics.filter(m => {
        if (selectedDistrict !== 'All' && m.district.name.toLowerCase() !== selectedDistrict.toLowerCase()) return false;
        if (availableDates.length > 0) {
            const mDate = m.date.substring(0, 7);
            const startDate = availableDates[dateRange[0]];
            const endDate = availableDates[dateRange[1]];
            if (mDate < startDate || mDate > endDate) return false;
        }
        return true;
    });

    // Dynamic alert filtering based on user selections
const filteredAlerts = useMemo(() => {
  if (!alerts || alerts.length === 0) return [];

  return alerts.filter(alert => {
    // Location filter
    if (selectedDistrict !== 'All') {
      const loc = alert.location?.toLowerCase() || '';
      if (!loc.includes(selectedDistrict.toLowerCase())) return false;
    }

    // Indicator filter (loose matching)
    if (selectedIndicator === 'temperature') {
      return ['heat', 'temp', 'wave'].some(k =>
        alert.title.toLowerCase().includes(k)
      );
    }

    if (selectedIndicator === 'rainfall') {
      return ['rain', 'flood', 'storm'].some(k =>
        alert.title.toLowerCase().includes(k)
      );
    }

    if (selectedIndicator === 'risk_score') {
      return ['dengue', 'malaria', 'asthma', 'cholera', 'heat stroke']
        .some(k => alert.title.toLowerCase().includes(k));
    }

    return true;
  });
}, [alerts, selectedDistrict, selectedIndicator]);


    const districtDataMap = filteredMetrics.reduce((acc, m) => {
        const name = m.district.name;
        if (!acc[name]) {
            acc[name] = { temp: [], precip: [], risk: [] };
        }
        acc[name].temp.push(m.temperature || 0);
        acc[name].precip.push(m.rainfall || 0);
        const maxRisk = m.risks ? Math.max(...Object.values(m.risks)) : 0;
        acc[name].risk.push(maxRisk);
        return acc;
    }, {} as Record<string, { temp: number[], precip: number[], risk: number[] }>);

    const sortedDistrictNames = Object.keys(districtDataMap).sort();
    const chartLabels = sortedDistrictNames;
    const chartTemps = sortedDistrictNames.map(name => Math.max(...districtDataMap[name].temp));
    const chartPrecips = sortedDistrictNames.map(name => {
        const sum = districtDataMap[name].precip.reduce((a, b) => a + b, 0);
        return sum / districtDataMap[name].precip.length;
    });

    const climateChartData = {
        options: {
            chart: { type: 'bar', toolbar: { show: false } },
            stroke: { width: [0, 2], curve: 'smooth' },
            colors: ['#008FFB', '#FEB019'],
            dataLabels: { enabled: false },
            labels: chartLabels,
            xaxis: { labels: { rotate: -45 } },
            yaxis: [
                {
                    title: { text: 'Precipitation (mm)' },
                    labels: { formatter: (val: number) => val.toFixed(1) }
                },
                {
                    opposite: true,
                    title: { text: 'Max Temp (°C)' },
                    labels: { formatter: (val: number) => val.toFixed(1) }
                }
            ]
        },
        series: [
            { name: 'Precipitation (Avg)', type: 'column', data: chartPrecips },
            { name: 'Max Temperature', type: 'line', data: chartTemps }
        ]
    };

// ...keep all imports, interfaces, states, and hooks as-is...

return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
            <Box>
                <Typography variant="h4" fontWeight="bold">Climate x Health Dashboard</Typography>
                <Typography variant="body1" color="text.secondary">Real-time Copernicus Data & Health Risk Intelligence</Typography>
            </Box>
            <Box display="flex" gap={2}>
                <Card variant="outlined" sx={{ px: 2, py: 1, display: 'flex', alignItems: 'center', gap: 1, borderRadius: 3 }}>
                    <Avatar sx={{ bgcolor: 'info.light', color: 'info.main' }}><TempIcon /></Avatar>
                    <Box>
                        <Typography variant="caption" color="text.secondary">STATE AVG TEMP</Typography>
                        <Typography variant="body1" fontWeight="bold">{avgTemp}°C</Typography>
                    </Box>
                </Card>
                <Card variant="outlined" sx={{ px: 2, py: 1, display: 'flex', alignItems: 'center', gap: 1, borderRadius: 3 }}>
                    <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.main' }}><PrecipIcon /></Avatar>
                    <Box>
                        <Typography variant="caption" color="text.secondary">STATE AVG PRECIP</Typography>
                        <Typography variant="body1" fontWeight="bold">{avgPrecip} mm</Typography>
                    </Box>
                </Card>
            </Box>
        </Box>

        <Paper elevation={0} sx={{ p: 2, mb: 3, border: '1px solid #edf2f7', borderRadius: 3 }}>
            <Grid container spacing={4} alignItems="center">
                <Grid size={{ xs: 12, md: 3 }}>
                    <FormControl fullWidth size="small">
                        <InputLabel>Indicator</InputLabel>
                        <Select
                            size="small"
                            value={selectedIndicator}
                            label="Indicator"
                            onChange={(e) => setSelectedIndicator(e.target.value)}
                        >
                            <MenuItem value="temperature">Temperature</MenuItem>
                            <MenuItem value="rainfall">Precipitation</MenuItem>
                            <MenuItem value="risk_score">Health Risk</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>
                <Grid size={{ xs: 12, md: 3 }}>
                    <FormControl fullWidth size="small">
                        <InputLabel>Location</InputLabel>
                        <Select
                            value={selectedDistrict || 'All'}
                            label="Location"
                            onChange={(e) => setSelectedDistrict(e.target.value)}
                            renderValue={(v) => (v === 'All' || !v) ? 'All Districts' : v}
                        >
                            <MenuItem value="All">All Districts</MenuItem>
                            {Array.from(new Set(metrics.map(m => m.district.name))).sort().map(name => (
                                <MenuItem key={name} value={name}>{name}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="caption" color="text.secondary" gutterBottom>
                        Timeline Period: {formatDateLabel(dateRange[0])} - {formatDateLabel(dateRange[1])}
                    </Typography>
                    <Box px={2}>
                        <Slider
                            value={dateRange}
                            onChange={handleDateRangeChange}
                            valueLabelDisplay="auto"
                            valueLabelFormat={formatDateLabel}
                            min={0}
                            max={Math.max(0, availableDates.length - 1)}
                            step={1}
                            marks={[
                                { value: 0, label: formatDateLabel(0) },
                                { value: Math.max(0, availableDates.length - 1), label: formatDateLabel(availableDates.length - 1) }
                            ]}
                        />
                    </Box>
                </Grid>
            </Grid>
        </Paper>

        {loading ? <LinearProgress /> : (
            <Grid container spacing={3}>
                {/* Map */}
                <Grid size={{ xs: 12, md: 8 }}>
                    <Paper elevation={0} sx={{ p: 0, height: 500, borderRadius: 3, border: '1px solid #edf2f7', overflow: 'hidden' }}>
                        <Box p={2} borderBottom="1px solid #edf2f7">
                            <Typography variant="h6" fontWeight="bold">Tamil Nadu - Health Risk Heatmap</Typography>
                        </Box>
                        <MapContainer
                            center={[11.1271, 78.6569]}
                            zoom={7}
                            style={{ height: 'calc(100% - 60px)', width: '100%', zIndex: 1 }}
                        >
                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                            {geoJsonData && (
                                <GeoJSON
                                    key={`geo-layer-${dateRange.join('-')}-${selectedIndicator}`}
                                    data={geoJsonData}
                                    style={(feature) => {
                                        const districtName = feature?.properties?.dtname;
                                        const districtMetrics = filteredMetrics.filter(m => m.district?.name?.toLowerCase() === districtName?.toLowerCase());
                                        let value = 0;
                                        if (districtMetrics.length > 0) {
                                            if (selectedIndicator === 'risk_score') value = Math.max(...districtMetrics.map(m => m.risks ? Math.max(...Object.values(m.risks)) : 0));
                                            else if (selectedIndicator === 'rainfall') value = districtMetrics.reduce((acc, m) => acc + (m.rainfall || 0), 0) / districtMetrics.length;
                                            else value = Math.max(...districtMetrics.map(m => m.temperature || 0));
                                        }

                                        const minVal = selectedIndicator === 'temperature' ? 25 : 0;
                                        const maxVal = selectedIndicator === 'temperature' ? 42 : selectedIndicator === 'rainfall' ? 15 : 100;

                                        const getGradientColor = (val: number, min: number, max: number) => {
                                            const ratio = Math.min(Math.max((val - min) / (max - min), 0), 1);
                                            if (selectedIndicator === 'rainfall') {
                                                return `rgb(${Math.round(220 - ratio * 220)}, ${Math.round(255 - ratio * 100)}, 255)`;
                                            }
                                            return ratio < 0.5 ? `rgb(${Math.round(255 * ratio * 2)}, 255, 0)` : `rgb(255, ${Math.round(255 * (2 - ratio * 2))}, 0)`;
                                        };

                                        const fill = (districtMetrics.length > 0) ? getGradientColor(value, minVal, maxVal) : '#e0e0e0';
                                        return { fillColor: fill, weight: 1, opacity: 1, color: 'white', fillOpacity: 0.8 };
                                    }}
                                    onEachFeature={(feature, layer) => {
                                        const districtName = feature?.properties?.dtname;
                                        const districtMetrics = filteredMetrics.filter(m => m.district?.name?.toLowerCase() === districtName?.toLowerCase());
                                        const latest = districtMetrics[districtMetrics.length - 1];
                                        let displayVal = 0;
                                        if (districtMetrics.length > 0) {
                                            if (selectedIndicator === 'temperature') displayVal = Math.max(...districtMetrics.map(m => m.temperature || 0));
                                            else if (selectedIndicator === 'risk_score') displayVal = Math.max(...districtMetrics.map(m => m.risks ? Math.max(...Object.values(m.risks)) : 0));
                                            else displayVal = districtMetrics.reduce((s, m) => s + (m.rainfall || 0), 0) / districtMetrics.length;
                                        }
                                        if (latest) {
                                            layer.bindPopup(`<strong>${districtName}</strong><br/>Selected Metric: ${displayVal.toFixed(1)}<br/><hr/>Temp: ${latest.temperature}°C<br/>Precip: ${latest.rainfall}mm<br/>Max Risk: ${latest.risks ? Math.max(...Object.values(latest.risks)) : 0}`);
                                        }
                                    }}
                                />
                            )}
                            {!geoJsonData && metrics.map((m) => {
                                if (!m.district?.lat || !m.district?.lng) return null;
                                const maxRisk = m.risks ? Math.max(...Object.values(m.risks)) : 0;
                                const color = maxRisk > 80 ? 'red' : maxRisk > 50 ? 'orange' : 'green';
                                return (
                                    <CircleMarker
                                        key={m.id}
                                        center={[m.district.lat, m.district.lng]}
                                        radius={8}
                                        fillColor={color}
                                        color="#000"
                                        weight={1}
                                        opacity={1}
                                        fillOpacity={0.8}
                                    >
                                        <Popup>
                                            <strong>{m.district.name}</strong><br />
                                            Risk: {maxRisk.toFixed(1)}<br />
                                            Temp: {m.temperature}°C<br />
                                            Precip: {m.rainfall}mm
                                        </Popup>
                                    </CircleMarker>
                                );
                            })}
                        </MapContainer>
                    </Paper>
                </Grid>

                {/* Forecast Alerts */}
                <Grid size={{ xs: 12, md: 4 }}>
                    <Paper elevation={0} sx={{ p: 0, height: 500, borderRadius: 3, border: '1px solid #edf2f7', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                        <Box p={2} borderBottom="1px solid #edf2f7" display="flex" alignItems="center" gap={1}>
                            <AlertIcon color="error" />
                            <Typography variant="h6" fontWeight="bold">Forecast Alerts</Typography>
                        </Box>
                        <Box p={2} sx={{ flexGrow: 1, overflowY: 'auto', bgcolor: '#f8fafc' }}>
                            {filteredAlerts.length === 0 ? (
                                <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" height="100%" color="text.secondary" p={4}>
                                    <AnalyticsIcon sx={{ fontSize: 48, mb: 1, opacity: 0.3 }} />
                                    <Typography variant="body2">No alerts for selected filters.</Typography>
                                    <Typography variant="caption" sx={{ mt: 0.5 }}>Try adjusting the indicator or location.</Typography>
                                </Box>
                            ) : (
                                <Box display="flex" flexDirection="column" gap={2}>
                                    {filteredAlerts.map((alert) => (
                                        <Card key={alert.id} variant="outlined" sx={{ borderRadius: 2, borderLeft: '4px solid', borderLeftColor: alert.severity === 'Critical' ? 'error.main' : 'warning.main' }}>
                                            <CardContent sx={{ p: 2 }}>
                                                <Box display="flex" justifyContent="space-between" mb={0.5}>
                                                    <Typography variant="subtitle2" fontWeight="bold">{alert.title}</Typography>
                                                    <Chip label={alert.severity} size="small" color={alert.severity === 'Critical' ? 'error' : 'warning'} />
                                                </Box>
                                                <Typography variant="caption" display="block" color="text.secondary">{alert.location}</Typography>
                                                <Typography variant="body2" sx={{ fontSize: '0.75rem', my: 1 }}>{alert.description}</Typography>
                                                <Typography variant="h6" fontWeight="bold">
                                                    {typeof alert.value === 'number' ? alert.value.toFixed(1) : alert.value}{alert.unit}
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </Box>
                            )}
                        </Box>
                    </Paper>
                </Grid>

                {/* Climate Chart */}
                <Grid size={{ xs: 12 }}>
                    <Paper elevation={0} sx={{ p: 3, height: 400, borderRadius: 3, border: '1px solid #edf2f7' }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom>District-wise Climate Overview</Typography>
                        <Chart
                            options={{
                                ...climateChartData.options,
                                annotations: filterDate ? { xaxis: [{ x: filterDistrict ? filterDistrict : '', borderColor: '#775DD0', label: { style: { color: '#fff', background: '#775DD0' }, text: `Triage Context: ${filterDate}` } }] } : {}
                            } as any}
                            series={climateChartData.series}
                            type="line"
                            height="85%"
                        />
                    </Paper>
                </Grid>
            </Grid>
        )}
    </Container>
);

};
