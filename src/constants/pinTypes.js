export const PIN_TYPES = [
  {
    id: 'buraco',
    label: 'Buraco na rua',
    colorName: 'Vermelho',
    color: '#E53935',
    badgeBackground: '#FFEBEE',
    textColor: '#B71C1C',
  },
  {
    id: 'mato',
    label: 'Mato na esquina',
    colorName: 'Verde',
    color: '#43A047',
    badgeBackground: '#E8F5E9',
    textColor: '#1B5E20',
  },
  {
    id: 'vazamento',
    label: 'Vazamento de água',
    colorName: 'Azul',
    color: '#1E88E5',
    badgeBackground: '#E3F2FD',
    textColor: '#0D47A1',
  },
  {
    id: 'transito',
    label: 'Problema de trânsito',
    colorName: 'Amarelo',
    color: '#FBC02D',
    badgeBackground: '#FFFDE7',
    textColor: '#8D6E00',
  },
  {
    id: 'outros',
    label: 'Outros problemas',
    colorName: 'Roxo',
    color: '#9C27B0',
    badgeBackground: '#F3E5F5',
    textColor: '#4A148C',
  },
];

const DEFAULT_PIN_TYPE = PIN_TYPES[0];

export function getPinTypeById(typeId) {
  return PIN_TYPES.find((type) => type.id === typeId) ?? DEFAULT_PIN_TYPE;
}
