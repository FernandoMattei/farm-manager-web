export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'operador';
  accountId?: string;
  account?: Account;
  createdAt?: string;
}

export interface Account {
  id: string;
  nome: string;
  createdAt: string;
}

export interface Farm {
  id: string;
  accountId?: string;
  name: string;
  location: string;
  createdAt: string;
  updatedAt?: string;
  talhoesCount?: number;
  totalArea?: number;
  talhoes?: Talhao[];
}

export interface Talhao {
  id: string;
  fazendaId?: string;
  name: string;
  cultura?: 'soja' | 'milho';
  area_ha: number;
  gpsPoint?: string;
  createdAt?: string;
  updatedAt?: string;
  fazenda?: {
    id: string;
    name: string;
    location: string;
  };
  farm?: {
    id: string;
    name: string;
    location: string;
  };
}

export interface TalhaoFoto {
  id: string;
  imageUrl: string;
  latitude: number | null;
  longitude: number | null;
  createdAt: string;
}

export interface UploadFotoData {
  imageData: string;
  latitude?: number;
  longitude?: number;
}

export interface Plantio {
  id: string;
  talhaoId: string;
  data: string;
  cultura: 'soja' | 'milho';
  cultivar: string;
  populacao: number;
  espacamento: number;
  aduboKgHa?: number | null;
  createdAt: string;
  updatedAt: string;
  talhao?: Talhao;
}

export interface Aplicacao {
  id: string;
  talhaoId: string;
  data: string;
  tipo: 'herbicida' | 'fungicida' | 'inseticida';
  produto: string;
  dosagem: number;
  area_aplicada_ha: number;
  operadorId: string;
  createdAt: string;
  updatedAt: string;
  talhao?: Talhao;
  operador?: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  organizationName: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface CreateFarmData {
  name: string;
  location: string;
}

export interface CreateTalhaoData {
  farmId: string;
  name: string;
  area_ha: number;
  gpsPoint?: string;
}

export interface CreatePlantioData {
  talhaoId: string;
  data: string;
  cultura: 'soja' | 'milho';
  cultivar: string;
  populacao: number;
  espacamento: number;
  aduboKgHa?: number;
}

export interface CreateAplicacaoData {
  talhaoId: string;
  data: string;
  tipo: 'herbicida' | 'fungicida' | 'inseticida';
  produto: string;
  dosagem: number;
  area_aplicada_ha: number;
}

export interface DailyReport {
  date: string;
  plantios: Plantio[];
  aplicacoes: Aplicacao[];
}

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  role: 'operador';
}
