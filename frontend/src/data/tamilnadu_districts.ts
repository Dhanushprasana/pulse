export interface TNDistrict {
    id: string;
    name: string;
    lat: number;
    lng: number;
    region: 'North' | 'South' | 'West' | 'East' | 'Central';
}

export const TAMIL_NADU_DISTRICTS: TNDistrict[] = [
    { id: 'chennai', name: 'Chennai', lat: 13.0827, lng: 80.2707, region: 'North' },
    { id: 'coimbatore', name: 'Coimbatore', lat: 11.0168, lng: 76.9558, region: 'West' },
    { id: 'madurai', name: 'Madurai', lat: 9.9252, lng: 78.1198, region: 'South' },
    { id: 'trichy', name: 'Tiruchirappalli', lat: 10.7905, lng: 78.7047, region: 'Central' },
    { id: 'salem', name: 'Salem', lat: 11.6643, lng: 78.1460, region: 'West' },
    { id: 'tirunelveli', name: 'Tirunelveli', lat: 8.7139, lng: 77.7567, region: 'South' },
    { id: 'erode', name: 'Erode', lat: 11.3410, lng: 77.7172, region: 'West' },
    { id: 'vellore', name: 'Vellore', lat: 12.9165, lng: 79.1325, region: 'North' },
    { id: 'thanjavur', name: 'Thanjavur', lat: 10.7870, lng: 79.1378, region: 'East' },
    { id: 'thoothukudi', name: 'Thoothukudi', lat: 8.7642, lng: 78.1348, region: 'South' },
    { id: 'kanyakumari', name: 'Kanyakumari', lat: 8.0883, lng: 77.5385, region: 'South' },
    { id: 'dharmapuri', name: 'Dharmapuri', lat: 12.1273, lng: 78.1582, region: 'West' },
    { id: 'kanchipuram', name: 'Kanchipuram', lat: 12.8342, lng: 79.7036, region: 'North' },
    { id: 'viluppuram', name: 'Viluppuram', lat: 11.9401, lng: 79.4861, region: 'North' },
    { id: 'cuddalore', name: 'Cuddalore', lat: 11.7480, lng: 79.7714, region: 'East' },
    { id: 'nagapattinam', name: 'Nagapattinam', lat: 10.7672, lng: 79.8444, region: 'East' },
];
