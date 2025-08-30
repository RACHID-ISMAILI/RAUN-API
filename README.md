# RAUN API (Vercel Serverless)

API gratuite à déployer sur **Vercel** (pas besoin du plan Blaze Firebase).
Fournit deux endpoints :
- `POST /api/moderate` — modération via OpenAI (omni-moderation-latest)
- `POST /api/chat` — assistant RAUN (gpt-4o-mini)

## Variables d'environnement (Vercel → Project Settings → Environment Variables)
- `OPENAI_API_KEY` : **obligatoire**
- `FIREBASE_SERVICE_ACCOUNT` : (optionnel) JSON de service account **si** vous souhaitez écrire dans Firestore.
  - Pour générer : Firebase Console → Project settings → Service accounts → "Generate new private key"
  - Collez le **contenu JSON** entier dans la variable.

## Déploiement
1. Créez un repo (ex. `RAUN-API`) et poussez ces fichiers, ou importez ce dossier directement dans Vercel.
2. Dans Vercel, ajoutez `OPENAI_API_KEY` (et `FIREBASE_SERVICE_ACCOUNT` si vous voulez les logs Firestore).
3. Déployez. Les URLs ressembleront à `https://<votre-projet>.vercel.app/api/chat` et `/api/moderate`.

## Appels depuis le site Firebase
Dans votre front (Firebase Hosting), remplacez :
```js
fetch('/api/chat', ...) // <-- ancien (Cloud Functions)
```
par
```js
fetch('https://<votre-projet>.vercel.app/api/chat', ...)
```
Idem pour `/api/moderate`.

## CORS
Par défaut, l'origine autorisée est `https://raun2-a392c.web.app`.
Modifiez `ALLOWED_ORIGIN` dans les fichiers si vous avez un autre domaine.
