# Deploy Web - Gestão de Fazendas

Este documento contém instruções para deploy da versão web do aplicativo.

## Visão Geral

O aplicativo funciona em:
- ✅ **Web** (navegadores desktop e mobile)
- ✅ **Android** (via Expo Go ou APK)
- ✅ **iOS** (via Expo Go ou App Store)

Todos os usuários (web, Android e iOS) se comunicam com o **mesmo backend** e compartilham os mesmos dados.

## Configuração do Backend

O backend já está configurado para aceitar requisições de qualquer origem (web e mobile).

### Variável de Ambiente Importante

```bash
# No arquivo .env do frontend
EXPO_PUBLIC_API_URL=https://seu-backend.abacus.ai/
```

Esta variável é automaticamente configurada pelo Abacus AI para cada ambiente:
- **Preview (dev):** URL temporária para testes
- **Production:** URL permanente após deploy

## Build para Web

### 1. Build de Desenvolvimento

```bash
cd /home/ubuntu/farm_management_app/react_native_space
yarn expo start --web
```

Acesse em: `http://localhost:8081`

### 2. Build de Produção

```bash
cd /home/ubuntu/farm_management_app/react_native_space
yarn expo export:web
```

Os arquivos serão gerados em: `web-build/`

### 3. Deploy

O diretório `web-build/` pode ser hospedado em:
- **Netlify**
- **Vercel**
- **GitHub Pages**
- **AWS S3 + CloudFront**
- **Firebase Hosting**
- Qualquer servidor web (Apache, Nginx, etc.)

## Diferenças entre Plataformas

### Web

**Upload de Fotos:**
- Usa input file HTML
- Acessa câmera via `capture="environment"`
- GPS via Geolocation API do navegador

**Armazenamento:**
- Token: localStorage (equivalente a AsyncStorage)

**Responsivo:**
- Layout se adapta a desktop e mobile

### Mobile (Android/iOS)

**Upload de Fotos:**
- Acessa câmera nativa via Expo ImagePicker
- GPS via Expo Location
- Permissões gerenciadas pelo sistema

**Armazenamento:**
- Token: AsyncStorage

## Funcionalidades Multiplataforma

✅ **Funcionam em todas as plataformas:**
- Login/Registro
- Gestão de fazendas
- Gestão de talhões
- Registro de plantios
- Registro de aplicações
- Upload de fotos (com adaptações)
- Relatórios
- Download Excel
- Copiar aplicações
- Edição de dados

## Testando Localmente

### 1. Backend

```bash
cd /home/ubuntu/farm_management_app/nodejs_space
yarn dev
```

Backend rodando em: `http://localhost:3000`

### 2. Frontend Web

```bash
cd /home/ubuntu/farm_management_app/react_native_space
yarn expo start --web
```

Frontend web rodando em: `http://localhost:8081`

### 3. Frontend Mobile

```bash
cd /home/ubuntu/farm_management_app/react_native_space
yarn expo start
```

Escaneie o QR code com:
- **Android:** App Expo Go
- **iOS:** Câmera nativa

## Comunicação entre Plataformas

### Arquitetura

```
┌─────────────┐
│   Web App   │
│  (Desktop)  │
└──────┬──────┘
       │
       │ HTTPS
       │
┌──────▼──────┐      ┌─────────────┐
│   Backend   │◄─────┤  Mobile App │
│   (NestJS)  │      │   (Expo)    │
│  PostgreSQL │      │  iOS/Android│
└──────▲──────┘      └─────────────┘
       │
       │ HTTPS
       │
┌──────┴──────┐
│  Web App    │
│  (Mobile)   │
└─────────────┘
```

Todos os clientes se conectam ao **mesmo backend** via HTTPS.

### Sincronização

- **Tempo real:** Pull-to-refresh em todas as telas
- **Cache local:** Dados salvos localmente (AsyncStorage/localStorage)
- **Conflitos:** Last-write-wins (última escrita prevalece)

## Usuários e Permissões

### Roles (Papéis)

1. **Admin**
   - Criar/editar/excluir fazendas
   - Criar/editar/excluir talhões
   - Criar/editar/excluir plantios
   - Criar/editar/excluir aplicações
   - Gerenciar usuários
   - Ver relatórios

2. **Operador**
   - Ver fazendas e talhões
   - Criar plantios
   - Criar aplicações
   - Fazer upload de fotos
   - Ver relatórios

### Multi-Tenant

Cada conta é isolada:
- Usuários de uma conta não veem dados de outras contas
- Autenticação via JWT
- Validação no backend garante segurança

## Troubleshooting

### Problema: "Network Error" na web

**Solução:**
```bash
# Verificar se backend está rodando
curl http://localhost:3000/api/health

# Verificar CORS no backend
# Deve retornar Access-Control-Allow-Origin: *
```

### Problema: Fotos não carregam na web

**Solução:**
- Verificar se navegador permite acesso à câmera (HTTPS obrigatório em produção)
- Verificar permissões de GPS no navegador

### Problema: AsyncStorage error na web

**Solução:**
- AsyncStorage funciona automaticamente na web via localStorage
- Limpar cache do navegador se houver problemas

## Performance

### Web

**Otimizações:**
- Bundle splitting automático (Expo Web)
- Assets otimizados
- Lazy loading de imagens
- Caching de API calls

### Mobile

**Otimizações:**
- Imagens comprimidas (quality: 0.5)
- Lazy loading de listas
- Pull-to-refresh eficiente

## Segurança

### Web

- ✅ HTTPS obrigatório em produção
- ✅ Token JWT em localStorage
- ✅ CORS configurado no backend
- ✅ Headers de segurança (CSP, etc.)

### Mobile

- ✅ Comunicação via HTTPS
- ✅ Token JWT em AsyncStorage
- ✅ Permissões do sistema (câmera, GPS)

## Próximos Passos

1. **Deploy do Backend**
   - Clique no botão "Deploy" na interface
   - Anote a URL de produção

2. **Configurar Frontend**
   - Backend configurará automaticamente EXPO_PUBLIC_API_URL

3. **Build Web**
   ```bash
   yarn expo export:web
   ```

4. **Deploy Web**
   - Hospedar conteúdo de `web-build/` em servidor

5. **Publicar Mobile**
   ```bash
   # Android
   eas build --platform android
   
   # iOS
   eas build --platform ios
   ```

## Suporte

Para dúvidas ou problemas:
- Verificar logs do backend
- Verificar console do navegador (F12)
- Verificar logs do Expo Go
