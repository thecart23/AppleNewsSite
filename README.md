# 🍎 Apple News Pro

Una piattaforma di notizie moderna e completa costruita con Node.js ed Express, che offre funzionalità di gestione notizie, commenti e autenticazione admin.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

## 📋 Descrizione

Apple News Pro è un'applicazione web full-stack che permette di:
- 📰 Pubblicare e gestire articoli di notizie
- 💬 Commentare le notizie con sistema di like/dislike
- 🔐 Pannello admin protetto con autenticazione JWT
- 🖼️ Upload di immagini (locale o Cloudinary)
- 🏷️ Categorizzazione automatica delle notizie
- 👤 Sistema di autori per gli articoli

## ✨ Caratteristiche

### Per gli Utenti
- Visualizzazione notizie con filtri per categoria
- Sistema di commenti interattivo
- Like e dislike sui commenti
- Interfaccia responsive e moderna
- Visualizzazione dettagliata di ogni articolo

### Per gli Admin
- Pannello di amministrazione protetto
- Creazione e pubblicazione notizie
- Upload immagini con supporto Cloudinary
- Eliminazione notizie singole o massive
- Gestione categorie e autori

## 🚀 Installazione

### Prerequisiti
- Node.js (v14 o superiore)
- npm o yarn

### Setup

1. **Clona il repository**
```bash
git clone <url-repository>
cd Apple\ News
```

2. **Installa le dipendenze**
```bash
npm install
```

3. **Configura le variabili d'ambiente**

Crea un file `.env` nella root del progetto:

```env
# Server
PORT=3000

# Autenticazione Admin
ADMIN_PASSWORD=tuaPasswordSicura
JWT_SECRET=tuoSecretJWT

# Cloudinary (opzionale - se non configurato usa storage locale)
CLOUDINARY_CLOUD_NAME=tuo_cloud_name
CLOUDINARY_API_KEY=tua_api_key
CLOUDINARY_API_SECRET=tuo_api_secret
```

4. **Avvia il server**

**Modalità sviluppo** (con auto-reload):
```bash
npm run dev
```

**Modalità produzione**:
```bash
npm start
```

5. **Apri l'applicazione**

Vai su `http://localhost:3000`

## 📁 Struttura del Progetto

```
Apple News/
├── public/                 # File statici frontend
│   ├── index.html         # Pagina principale notizie
│   ├── script.js          # Logica frontend principale
│   ├── styles.css         # Stili CSS
│   ├── admin.html         # Pannello amministrazione
│   ├── admin.js           # Logica admin
│   ├── login.html         # Pagina login admin
│   └── login.js           # Logica login
├── uploads/               # Immagini caricate (se non usi Cloudinary)
├── server.js              # Server Express e API
├── news.json              # Database notizie (file-based)
├── comments.json          # Database commenti (file-based)
├── package.json           # Dipendenze e script
└── .env                   # Variabili d'ambiente (NON committare!)
```

## 🔌 API Endpoints

### Pubblici

| Metodo | Endpoint | Descrizione |
|--------|----------|-------------|
| `GET` | `/api/news` | Ottieni tutte le notizie |
| `GET` | `/api/news/:id` | Ottieni una notizia specifica |
| `GET` | `/api/news/:id/comments` | Ottieni commenti di una notizia |
| `POST` | `/api/news/:id/comments` | Aggiungi un commento |
| `POST` | `/api/comments/:id/like` | Like a un commento |
| `POST` | `/api/comments/:id/dislike` | Dislike a un commento |
| `GET` | `/api/categories` | Ottieni tutte le categorie |
| `POST` | `/api/login` | Login admin (restituisce JWT) |

### Protetti (richiedono autenticazione)

| Metodo | Endpoint | Descrizione |
|--------|----------|-------------|
| `POST` | `/api/news` | Crea una nuova notizia |
| `DELETE` | `/api/news/:id` | Elimina una notizia |
| `DELETE` | `/api/news` | Elimina tutte le notizie |

**Autenticazione**: Includi l'header `Authorization: Bearer <token>` nelle richieste protette.

## 🎨 Tecnologie Utilizzate

### Backend
- **Express.js** - Framework web
- **JWT** - Autenticazione sicura
- **Multer** - Upload file
- **Cloudinary** - Storage immagini cloud (opzionale)
- **dotenv** - Gestione variabili d'ambiente
- **CORS** - Cross-Origin Resource Sharing

### Frontend
- **HTML5** - Struttura
- **CSS3** - Stili moderni
- **Vanilla JavaScript** - Logica client-side
- **Fetch API** - Chiamate HTTP

### Storage
- **File-based JSON** - Database leggero per notizie e commenti
- **File system locale** o **Cloudinary** - Storage immagini

## 🔐 Accesso Admin

1. Vai su `http://localhost:3000/login.html`
2. Inserisci la password configurata in `.env` (`ADMIN_PASSWORD`)
3. Accedi al pannello admin per gestire le notizie

**Password di default**: `changeme123` (⚠️ CAMBIALA in produzione!)

## 🖼️ Upload Immagini

L'applicazione supporta due modalità di storage:

### 1. Storage Locale (default)
Le immagini vengono salvate nella cartella `uploads/`

### 2. Cloudinary (consigliato per produzione)
Configura le credenziali Cloudinary nel file `.env` per storage cloud automatico

## 🛠️ Sviluppo

### Script disponibili

```bash
# Avvia in modalità sviluppo con nodemon
npm run dev

# Avvia in modalità produzione
npm start
```

### Modificare il codice

- **Frontend**: Modifica i file in `public/`
- **Backend**: Modifica `server.js`
- **Stili**: Modifica `public/styles.css`

## 📝 Note Importanti

- I file `news.json` e `comments.json` vengono creati automaticamente al primo avvio
- La cartella `uploads/` viene creata automaticamente se non esiste
- Il token JWT ha una validità di 8 ore
- Se Cloudinary non è configurato, l'app usa automaticamente lo storage locale

## 🚨 Sicurezza

⚠️ **IMPORTANTE per la produzione**:
- Cambia `ADMIN_PASSWORD` e `JWT_SECRET` nel file `.env`
- Non committare mai il file `.env` su repository pubblici
- Usa HTTPS in produzione
- Implementa rate limiting per le API pubbliche
- Valida e sanitizza tutti gli input utente

## 📄 Licenza

Questo progetto è distribuito sotto licenza MIT.

## 👨‍💻 Autore

Creato con ❤️ per gestire notizie in modo semplice ed efficace.

## 🤝 Contribuire

I contributi sono benvenuti! Sentiti libero di aprire issue o pull request.

---

**Buon utilizzo di Apple News Pro! 🍎📰**
