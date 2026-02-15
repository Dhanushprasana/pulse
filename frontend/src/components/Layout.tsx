import React, { useState } from 'react';
import {
    Box,
    Drawer,
    AppBar,
    Toolbar,
    List,
    Typography,
    Divider,
    IconButton,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Avatar,
    Menu,
    MenuItem,
    Link,
} from '@mui/material';
import {
    Menu as MenuIcon,
    Dashboard as DashboardIcon,
    LocalHospital as HospitalIcon,
    Assignment as TriageIcon,
    Description as RecordIcon,
    ExitToApp as LogoutIcon,
    Public as ClimateIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom';

const drawerWidth = 240;

interface LayoutProps {
    children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const navigate = useNavigate();
    const location = useLocation();

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        // Clear auth data in real app
        navigate('/');
    };

    const hospitalItems = [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/hospital/dashboard' },
        { text: 'Triage Queue', icon: <TriageIcon />, path: '/hospital/triage' },
        { text: 'Patient Records', icon: <RecordIcon />, path: '/hospital/records' },
        { text: 'Climate Analytics', icon: <ClimateIcon />, path: '/climate/dashboard' },
    ];

    const patientItems = [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/patient/dashboard' },
        { text: 'Symptom Check', icon: <TriageIcon />, path: '/patient/symptom-check' },
        { text: 'Find Hospitals', icon: <HospitalIcon />, path: '/patient/hospitals' },
        { text: 'My Records', icon: <RecordIcon />, path: '/patient/records' },
    ];

    const climateItems = [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/climate/dashboard' },
    ];

    const isHospitalPath = location.pathname.startsWith('/hospital');
    const isPatientPath = location.pathname.startsWith('/patient');
    const isClimatePath = location.pathname.startsWith('/climate');

    const menuItems = isHospitalPath ? hospitalItems : isPatientPath ? patientItems : isClimatePath ? climateItems : [];

    const drawer = (
        <Box>
            <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 2 }}>
                <Typography variant="h5" color="primary" fontWeight="bold">Pulse</Typography>
                <Typography variant="caption" sx={{ ml: 1, color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    {isClimatePath && <ClimateIcon sx={{ fontSize: 16 }} />}
                    {isHospitalPath ? 'Hospital' : isPatientPath ? 'Patient' : 'Climate'}
                </Typography>
            </Toolbar>
            <Divider />
            <List sx={{ px: 2, pt: 2 }}>
                {menuItems.map((item) => (
                    <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
                        <ListItemButton
                            component={RouterLink}
                            to={item.path}
                            selected={location.pathname === item.path}
                            sx={{
                                borderRadius: 2,
                                '&.Mui-selected': {
                                    bgcolor: 'primary.main',
                                    color: 'white',
                                    '&:hover': { bgcolor: 'primary.dark' },
                                    '& .MuiListItemIcon-root': { color: 'white' }
                                }
                            }}
                        >
                            <ListItemIcon sx={{ minWidth: 40 }}>
                                {item.icon}
                            </ListItemIcon>
                            <ListItemText primary={item.text} primaryTypographyProps={{ fontWeight: location.pathname === item.path ? 'bold' : 'normal' }} />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>

            <Box sx={{ position: 'absolute', bottom: 20, left: 0, right: 0, px: 2 }}>
                <Divider sx={{ mb: 2 }} />
                <ListItemButton onClick={handleLogout} sx={{ borderRadius: 2 }}>
                    <ListItemIcon sx={{ minWidth: 40 }}><LogoutIcon /></ListItemIcon>
                    <ListItemText primary="Exit Portal" />
                </ListItemButton>
            </Box>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8fafc' }}>
            <AppBar
                position="fixed"
                elevation={0}
                sx={{
                    width: { md: `calc(100% - ${drawerWidth}px)` },
                    ml: { md: `${drawerWidth}px` },
                    bgcolor: 'white',
                    borderBottom: '1px solid #edf2f7',
                }}
            >
                <Toolbar sx={{ justifyContent: 'space-between' }}>
                    <IconButton
                        color="inherit"
                        aria-label="open drawer"
                        edge="start"
                        onClick={handleDrawerToggle}
                        sx={{ mr: 2, display: { md: 'none' }, color: 'text.primary' }}
                    >
                        <MenuIcon />
                    </IconButton>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }} component="nav">
                        <Typography variant="body2" color="text.secondary" sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 0.5 }}>
                            <Link component={RouterLink} to="/" color="inherit" underline="hover" sx={{ cursor: 'pointer' }}>Pulse</Link>
                            <span> &gt; </span>
                            <Link
                                component={RouterLink}
                                to={isHospitalPath ? '/hospital/dashboard' : isPatientPath ? '/patient/dashboard' : '/climate/dashboard'}
                                color="inherit"
                                underline="hover"
                                sx={{ cursor: 'pointer' }}
                            >
                                {isHospitalPath ? 'Hospital' : isPatientPath ? 'Patient' : 'Climate'}
                            </Link>
                            <span> &gt; </span>
                            <Typography component="span" variant="body2" fontWeight="bold" color="text.primary">
                                {menuItems.find(i => i.path === location.pathname)?.text || 'Overview'}
                            </Typography>
                        </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Typography variant="body2" fontWeight="bold" color="text.primary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                            {isHospitalPath ? 'Chennai General' : isPatientPath ? 'John Doe' : 'Climate Analyst'}
                        </Typography>
                        <Avatar
                            onClick={handleMenuOpen}
                            sx={{ cursor: 'pointer', bgcolor: 'primary.main', width: 32, height: 32 }}
                        >
                            {isHospitalPath ? 'C' : isPatientPath ? 'J' : 'C'}
                        </Avatar>
                        <Menu
                            anchorEl={anchorEl}
                            open={Boolean(anchorEl)}
                            onClose={handleMenuClose}
                            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                        >
                            <MenuItem onClick={handleLogout}>Profile</MenuItem>
                            <MenuItem onClick={handleLogout}>Settings</MenuItem>
                            <Divider />
                            <MenuItem onClick={handleLogout}>Logout</MenuItem>
                        </Menu>
                    </Box>
                </Toolbar>
            </AppBar>

            <Box
                component="nav"
                sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
            >
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={handleDrawerToggle}
                    ModalProps={{ keepMounted: true }}
                    sx={{
                        display: { xs: 'block', md: 'none' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, borderRight: '1px solid #edf2f7' },
                    }}
                >
                    {drawer}
                </Drawer>
                <Drawer
                    variant="permanent"
                    sx={{
                        display: { xs: 'none', md: 'block' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, borderRight: '1px solid #edf2f7' },
                    }}
                    open
                >
                    {drawer}
                </Drawer>
            </Box>

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: 3,
                    width: { md: `calc(100% - ${drawerWidth}px)` },
                    mt: '64px'
                }}
            >
                {children}
            </Box>
        </Box>
    );
};
