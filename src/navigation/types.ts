export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type FazendasStackParamList = {
  FazendasList: undefined;
  FarmForm: { farmId?: string };
  FazendaDetail: { farmId: string };
  TalhaoForm: { talhaoId?: string; farmId: string };
  TalhaoDetail: { talhaoId: string };
  EditTalhao: { talhaoId: string; farmId: string };
  PlantioForm: { talhaoId: string };
  EditPlantio: { plantioId: string };
  AplicacaoForm: { talhaoId: string };
  EditAplicacao: { aplicacaoId: string };
  DuplicateAplicacao: { aplicacaoId: string; farmId: string; currentTalhaoId: string };
};

export type RelatoriosStackParamList = {
  RelatoriosList: undefined;
};

export type PerfilStackParamList = {
  PerfilMain: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Fazendas: undefined;
  Relatorios: undefined;
  Perfil: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};
