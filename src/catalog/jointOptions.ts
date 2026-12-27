export const JOINT_OPTIONS_STD = [
  { value: '10/19', label: '10/19 (ISO/DIN)' },
  { value: '14/20', label: '14/20 (ASTM)' },
  { value: '14/23', label: '14/23 (ISO/DIN)' },
  { value: '19/22', label: '19/22 (ASTM)' },
  { value: '19/26', label: '19/26 (ISO/DIN)' },
  { value: '24/29', label: '24/29 (ISO/DIN)' },
  { value: '24/40', label: '24/40 (ASTM)' },
  { value: '29/32', label: '29/32 (ISO/DIN)' },
  { value: '29/42', label: '29/42 (ASTM)' },
  { value: '34/45', label: '34/45 (ASTM)' },
  { value: 'S18/9', label: 'Esférico S 18/9' },
  { value: 'S28/15', label: 'Esférico S 28/15' },
];

export const JOINT_OPTIONS_WITH_PLAIN = [
  ...JOINT_OPTIONS_STD,
  { value: 'liso', label: 'Boca lisa' },
];

export const VOLUME_OPTIONS_LAB = [
  { value: 25, label: '25 mL' },
  { value: 50, label: '50 mL' },
  { value: 100, label: '100 mL' },
  { value: 250, label: '250 mL' },
  { value: 500, label: '500 mL' },
  { value: 1000, label: '1000 mL' },
  { value: 2000, label: '2000 mL' },
];
