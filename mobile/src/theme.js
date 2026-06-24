// Whiskey Row design tokens, ported from the prototype's CSS variables.

export const PALETTES = {
  light: {
    bg: '#E8DAC0',
    bg2: '#E0CFB0',
    surface: '#FBF5EA',
    surface2: '#F2E7D2',
    ink: '#241710',
    ink2: '#5A4632',
    muted: '#917A5C',
    line: '#D9C7A8',
    amber: '#A75D1E',
    amber2: '#8A4A14',
    red: '#8C2C1D',
    gold: '#B0832A',
    green: '#3E7A4B',
    chip: '#EEE2CC',
    onAmber: '#FBF4E8',
    shadow: 'rgba(60,40,15,0.16)',
    heroBg: '#2A1A0F',
    scrim: 'rgba(12,8,4,0.55)',
  },
  dark: {
    bg: '#0E0A07',
    bg2: '#140E09',
    surface: '#1C150E',
    surface2: '#241B11',
    ink: '#F4EBDB',
    ink2: '#CDBA9B',
    muted: '#8C7858',
    line: '#33271A',
    amber: '#E6A23C',
    amber2: '#F2B852',
    red: '#E0492F',
    gold: '#E0B24A',
    green: '#5BB36A',
    chip: '#241B11',
    onAmber: '#1A1209',
    shadow: 'rgba(0,0,0,0.5)',
    heroBg: '#1A1209',
    scrim: 'rgba(8,5,2,0.7)',
  },
};

// Google font family names as loaded by @expo-google-fonts/*
export const FONTS = {
  display: 'Anton_400Regular', // big headline type
  heading: 'Oswald_600SemiBold',
  headingMed: 'Oswald_500Medium',
  headingBold: 'Oswald_700Bold',
  body: 'HankenGrotesk_400Regular',
  bodyMed: 'HankenGrotesk_500Medium',
  bodySemi: 'HankenGrotesk_600SemiBold',
  bodyBold: 'HankenGrotesk_700Bold',
  bodyXBold: 'HankenGrotesk_800ExtraBold',
};

export const FONT_MODULES = () => ({
  Anton_400Regular: require('@expo-google-fonts/anton/Anton_400Regular.ttf'),
  Oswald_400Regular: require('@expo-google-fonts/oswald/Oswald_400Regular.ttf'),
  Oswald_500Medium: require('@expo-google-fonts/oswald/Oswald_500Medium.ttf'),
  Oswald_600SemiBold: require('@expo-google-fonts/oswald/Oswald_600SemiBold.ttf'),
  Oswald_700Bold: require('@expo-google-fonts/oswald/Oswald_700Bold.ttf'),
  HankenGrotesk_400Regular: require('@expo-google-fonts/hanken-grotesk/HankenGrotesk_400Regular.ttf'),
  HankenGrotesk_500Medium: require('@expo-google-fonts/hanken-grotesk/HankenGrotesk_500Medium.ttf'),
  HankenGrotesk_600SemiBold: require('@expo-google-fonts/hanken-grotesk/HankenGrotesk_600SemiBold.ttf'),
  HankenGrotesk_700Bold: require('@expo-google-fonts/hanken-grotesk/HankenGrotesk_700Bold.ttf'),
  HankenGrotesk_800ExtraBold: require('@expo-google-fonts/hanken-grotesk/HankenGrotesk_800ExtraBold.ttf'),
});
