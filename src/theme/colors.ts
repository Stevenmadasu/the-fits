// Color Palette - The Fits Design System

export const colors = {
    // Primary - Deep Forest Green
    primary: {
        50: '#E8F5E9',
        100: '#C8E6C9',
        200: '#A5D6A7',
        300: '#81C784',
        400: '#66BB6A',
        500: '#1B3B2B', // Forest Green (Ralph Lauren)
        600: '#142E21',
        700: '#0E2117',
        800: '#08140E',
        900: '#030805',
    },

    // Secondary - Warm Linen/Stone
    secondary: {
        50: '#FCFBF9',
        100: '#F5F2EB', // Linen
        200: '#EBE5D9',
        300: '#DED6C5',
        400: '#D0C6B0',
        500: '#8B5E3C', // Bark Brown Accent
        600: '#704B30',
        700: '#563924',
        800: '#3C2719',
        900: '#22160E',
    },

    // Neutrals - Warm Greys
    neutral: {
        50: '#FDFBF7', // Warm Cream Background
        100: '#F5F5F4',
        200: '#E7E5E4',
        300: '#D6D3D1',
        400: '#A8A29E',
        500: '#78716C',
        600: '#57534E',
        700: '#44403C',
        800: '#292524',
        900: '#1C1917', // Warm Black
        950: '#0C0A09',
    },

    // Semantic colors - Muted/Natural
    success: {
        light: '#E6F4EA',
        main: '#1B3B2B', // Use Primary Green for success
        dark: '#142E21',
    },
    warning: {
        light: '#FEF3C7',
        main: '#D97706',
        dark: '#B45309',
    },
    error: {
        light: '#FEE2E2',
        main: '#9F3A3A', // Terra Cotta Red
        dark: '#7F1D1D',
    },
    info: {
        light: '#DBEAFE',
        main: '#3B82F6', // Keep blue for pure system info if needed, or mute it
        dark: '#1D4ED8',
    },

    // Background
    background: {
        primary: '#FDFBF7', // Warm Off-White
        secondary: '#F5F2EB', // Linen
        tertiary: '#FFFFFF', // Pure White (Only for inputs/modals)
        dark: '#1B3B2B', // Forest Wall
    },

    // Text
    text: {
        primary: '#1C1917', // Warm Black
        secondary: '#57534E', // Stone Grey
        tertiary: '#A8A29E', // Warm Grey
        inverse: '#FDFBF7', // Cream text on dark bg
    },

    // Transparent overlays
    overlay: {
        light: 'rgba(253, 251, 247, 0.9)',
        dark: 'rgba(27, 59, 43, 0.6)',
    },
};

export default colors;
