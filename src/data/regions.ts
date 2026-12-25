import { getLocales } from 'expo-localization';

import type { RegionCode } from '../types';

export const REGIONS: Array<{
  code: RegionCode;
  name: string;
  flag: string;
}> = [
  { code: 'PE', name: 'Perú', flag: '🇵🇪' },
  { code: 'MX', name: 'México', flag: '🇲🇽' },
  { code: 'AR', name: 'Argentina', flag: '🇦🇷' },
  { code: 'CO', name: 'Colombia', flag: '🇨🇴' },
  { code: 'CL', name: 'Chile', flag: '🇨🇱' },
  { code: 'VE', name: 'Venezuela', flag: '🇻🇪' },
  { code: 'ES', name: 'España', flag: '🇪🇸' },
  { code: 'GENERAL', name: 'Español general', flag: '🌎' },
];

const SUPPORTED = new Set<RegionCode>(REGIONS.map((region) => region.code));

export function detectDeviceRegion(): RegionCode {
  const regionCode = getLocales()[0]?.regionCode?.toUpperCase() as RegionCode | undefined;
  return regionCode && SUPPORTED.has(regionCode) ? regionCode : 'GENERAL';
}

export function getRegion(code: RegionCode) {
  return REGIONS.find((region) => region.code === code) ?? REGIONS[REGIONS.length - 1]!;
}
