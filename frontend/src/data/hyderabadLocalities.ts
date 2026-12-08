export interface LocalityInfo {
  name: string;
  zone: string;
  latitude: number;
  longitude: number;
}

export const HYDERABAD_LOCALITIES: LocalityInfo[] = [
  { name: 'Kukatpally', zone: 'North-West', latitude: 17.4875, longitude: 78.4158 },
  { name: 'KPHB', zone: 'North-West', latitude: 17.4933, longitude: 78.3989 },
  { name: 'Miyapur', zone: 'North-West', latitude: 17.4969, longitude: 78.3614 },
  { name: 'Ameerpet', zone: 'Central', latitude: 17.4375, longitude: 78.4482 },
  { name: 'Madhapur', zone: 'IT Corridor', latitude: 17.4483, longitude: 78.3915 },
  { name: 'Hitech City', zone: 'IT Corridor', latitude: 17.4435, longitude: 78.3772 },
  { name: 'Gachibowli', zone: 'IT Corridor', latitude: 17.4401, longitude: 78.3489 },
  { name: 'Kondapur', zone: 'IT Corridor', latitude: 17.4699, longitude: 78.3578 },
  { name: 'Manikonda', zone: 'West', latitude: 17.4005, longitude: 78.3794 },
  { name: 'Mehdipatnam', zone: 'South-West', latitude: 17.3916, longitude: 78.4400 },
  { name: 'Tolichowki', zone: 'South-West', latitude: 17.4011, longitude: 78.4138 },
  { name: 'Banjara Hills', zone: 'Central-West', latitude: 17.4156, longitude: 78.4357 },
  { name: 'Jubilee Hills', zone: 'West', latitude: 17.4319, longitude: 78.4073 },
  { name: 'Dilsukhnagar', zone: 'East', latitude: 17.3688, longitude: 78.5247 },
  { name: 'LB Nagar', zone: 'East', latitude: 17.3457, longitude: 78.5522 },
  { name: 'Uppal', zone: 'North-East', latitude: 17.4022, longitude: 78.5601 },
  { name: 'Secunderabad', zone: 'North', latitude: 17.4399, longitude: 78.4983 },
  { name: 'Begumpet', zone: 'North-Central', latitude: 17.4448, longitude: 78.4682 },
  { name: 'Kompally', zone: 'North', latitude: 17.5376, longitude: 78.4836 },
  { name: 'Chandanagar', zone: 'North-West', latitude: 17.4932, longitude: 78.3243 },
  { name: 'Nizampet', zone: 'North-West', latitude: 17.5186, longitude: 78.3846 },
  { name: 'Bachupally', zone: 'North-West', latitude: 17.5350, longitude: 78.3667 },
  { name: 'Masab Tank', zone: 'Central', latitude: 17.3970, longitude: 78.4503 },
  { name: 'Bolarum', zone: 'North', latitude: 17.5256, longitude: 78.5133 },
  { name: 'RTC X Roads', zone: 'Central', latitude: 17.4082, longitude: 78.4983 },
  { name: 'Neredmet', zone: 'North-East', latitude: 17.4764, longitude: 78.5372 },
  { name: 'Nampally', zone: 'Central', latitude: 17.3923, longitude: 78.4682 },
  { name: 'Shaikpet', zone: 'West', latitude: 17.4125, longitude: 78.3970 },
  { name: 'RC Puram', zone: 'North-West', latitude: 17.5186, longitude: 78.2936 },
  { name: 'Borabanda', zone: 'North-West', latitude: 17.4589, longitude: 78.4124 },
  { name: 'Vanasthalipuram', zone: 'East', latitude: 17.3324, longitude: 78.5678 },
  { name: 'Madinaguda', zone: 'North-West', latitude: 17.5020, longitude: 78.3300 },
  { name: 'Charminar', zone: 'South', latitude: 17.3616, longitude: 78.4747 },
  { name: 'Malkajgiri', zone: 'North-East', latitude: 17.4516, longitude: 78.5312 },
];

export const HYDERABAD_LOCALITY_NAMES = HYDERABAD_LOCALITIES.map(l => l.name);
