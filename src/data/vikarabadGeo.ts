export interface MandalOption {
  name: string;
  regionNote: string;
  villages: string[];
}

/**
 * Vikarabad district mandals and representative villages/localities.
 * Used for location search, filtering, and property submission forms.
 */
export const VIKARABAD_MANDALS: MandalOption[] = [
  {
    name: 'Vikarabad',
    regionNote: 'District HQ & Ananthagiri Hills',
    villages: ['Ananthagiri', 'Shivareddypet', 'Alampally', 'Kothagadi', 'Madgul Chittempally', 'Burgupally'],
  },
  {
    name: 'Tandur',
    regionNote: 'Commercial & Limestone Hub',
    villages: ['Tandur Town', 'Guntapally', 'Karankote', 'Chengole', 'Malreddypally', 'Belkatur'],
  },
  {
    name: 'Parigi',
    regionNote: 'NH-163 Growth Corridor',
    villages: ['Parigi Town', 'Raghavapur', 'Naskal', 'Barkatpally', 'Syedpally', 'Malkapur'],
  },
  {
    name: 'Mominpet',
    regionNote: 'Shankarpally–Vikarabad Belt',
    villages: ['Mominpet', 'Chityal', 'Tekulapally', 'Velchal', 'Enkepally', 'Yenkathala'],
  },
  {
    name: 'Marpalle',
    regionNote: 'Farmland & Farmhouse Belt',
    villages: ['Marpalle', 'Patloor', 'Buchanpally', 'Ghanpur', 'Komsettypally', 'Kothlapur'],
  },
  {
    name: 'Dharur',
    regionNote: 'Green Orchard & Hill Belt',
    villages: ['Dharur', 'Nagaram', 'Kerelli', 'Gattupally', 'Ebbanoor', 'Allapur'],
  },
  {
    name: 'Nawabpet',
    regionNote: 'West Hyderabad Connectivity',
    villages: ['Nawabpet', 'Chincholi', 'Chittigidda', 'Mubarakpur', 'Pulusumamidi', 'Aknapur'],
  },
  {
    name: 'Pudur',
    regionNote: 'Parigi–Shadnagar Axis',
    villages: ['Pudur', 'Rakonda', 'Kankal', 'Manneguda', 'Gangupally', 'Cheelapur'],
  },
  {
    name: 'Kodangal',
    regionNote: 'Southern Commercial & Agri Zone',
    villages: ['Kodangal', 'Hasnabad', 'Parsapur', 'Tekalkode', 'Indanoor'],
  },
  {
    name: 'Kulkacherla',
    regionNote: 'Agricultural & Residential Belt',
    villages: ['Kulkacherla', 'Choudapur', 'Antharam', 'Bandayelkapally', 'Mujahidpur'],
  },
  {
    name: 'Yalal',
    regionNote: 'Kagna River Agri Zone',
    villages: ['Yalal', 'Kokat', 'Devunoor', 'Juntpally', 'Agnoor'],
  },
  {
    name: 'Basheerabad',
    regionNote: 'Stone & Farmland Belt',
    villages: ['Basheerabad', 'Navalga', 'Marpally Kalan', 'Mailwar', 'Kamsanpally'],
  },
  {
    name: 'Peddemul',
    regionNote: 'Tandur–Vikarabad Link',
    villages: ['Peddemul', 'Tattapally', 'Girmapur', 'Mambapur', 'Marpally'],
  },
  {
    name: 'Doma',
    regionNote: 'Fertile Red-Soil Plains',
    villages: ['Doma', 'Bompally', 'Dornala', 'Gudupally', 'Pothireddypally'],
  },
  {
    name: 'Bantwaram',
    regionNote: 'Serene Rural Estates',
    villages: ['Bantwaram', 'Toram', 'Salabatpur', 'Nurullapur', 'Rompally'],
  },
  {
    name: 'Kotepally',
    regionNote: 'Kotepally Reservoir Zone',
    villages: ['Kotepally', 'Barwad', 'Enkepally', 'Marpally', 'Raudpally'],
  },
];

export const ALL_MANDAL_NAMES: string[] = VIKARABAD_MANDALS.map((m) => m.name);

export function getVillagesByMandal(mandalName: string): string[] {
  if (!mandalName || mandalName === 'all') {
    return Array.from(new Set(VIKARABAD_MANDALS.flatMap((m) => m.villages))).sort();
  }
  const found = VIKARABAD_MANDALS.find(
    (m) => m.name.toLowerCase() === mandalName.toLowerCase(),
  );
  return found ? found.villages : [];
}
