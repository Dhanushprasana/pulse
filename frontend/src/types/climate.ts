/**
 * Enum for Climate-Sensitive Diseases tracked by Pulse.
 * Each disease is linked to specific environmental triggers.
 */
export const ClimateSensitiveDisease = {
    // Vector-Borne (Rainfall/Humidity sensitive)
    DENGUE: 'Dengue',
    MALARIA: 'Malaria',
    CHIKUNGUNYA: 'Chikungunya',

    // Respiratory (Air Quality/Temperature sensitive)
    ASTHMA: 'Asthma',
    COPD: 'COPD',
    PNEUMONIA: 'Pneumonia',
    BRONCHITIS: 'Bronchitis',

    // Heat-Related (Heat Index/UV sensitive)
    HEAT_STROKE: 'Heat Stroke',
    DEHYDRATION: 'Dehydration',
    HEAT_EXHAUSTION: 'Heat Exhaustion',

    // Water-Borne (Rainfall/Flooding sensitive)
    TYPHOID: 'Typhoid',
    CHOLERA: 'Cholera',
    LEPTOSPIROSIS: 'Leptospirosis'
} as const;

export type ClimateSensitiveDisease = typeof ClimateSensitiveDisease[keyof typeof ClimateSensitiveDisease];

/**
 * Hospital Departments relevant to Climate-Health monitoring.
 */
export const HospitalDepartment = {
    EMERGENCY: 'Emergency',
    INFECTIOUS_DISEASES: 'Infectious Diseases',
    PULMONOLOGY: 'Pulmonology',
    PEDIATRICS: 'Pediatrics',
    INTERNAL_MEDICINE: 'Internal Medicine',
    CARDIOLOGY: 'Cardiology'
} as const;

export type HospitalDepartment = typeof HospitalDepartment[keyof typeof HospitalDepartment];
