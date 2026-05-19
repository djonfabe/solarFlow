# 📄 PRD — SolarFlow MVP

> **Product Requirements Document**
> Version 1.0 — Mai 2026
> Auteur : Pascal (Wiinon Energy)
> Outil cible : Claude Code / Cursor

---

## 1. Vision produit

**SolarFlow** est l'outil tout-en-un qui transforme une demande client en proposition technique professionnelle en moins de 30 minutes pour les installateurs solaires d'Afrique de l'Ouest. Aujourd'hui, un installateur passe 6 à 10 heures à dimensionner une installation sur Excel puis à mettre en page une proposition Word — pendant ce temps, son concurrent a déjà signé. SolarFlow centralise le dimensionnement hybride (PV + batterie + groupe + réseau intermittent), génère automatiquement un document DOCX brandé aux couleurs de l'installateur, et garde un historique versionné de chaque révision client. **Notre ambition : devenir l'outil par défaut des 500+ installateurs solaires de l'UEMOA d'ici 2028, en commençant par 50 clients payants au Burkina Faso, Mali, Sénégal et Côte d'Ivoire en année 1.**

---

## 2. Personas

### 2.1 Pascal — Le manager technique débordé (persona principal)

- **Âge** : 35-45 ans
- **Rôle** : Responsable technique / ingénieur solaire dans une entreprise d'installation (10-30 employés)
- **Localisation** : Ouagadougou, Bamako, Dakar, Abidjan, Cotonou, Lomé, Niamey, Conakry
- **Stack actuel** : Excel pour dimensionnement, Word pour propositions, WhatsApp pour clients, Drive pour archivage
- **Douleurs majeures** :
  - Refait 3 fois le même dimensionnement quand le client change ses besoins → pas de versionning
  - Passe 6h à mettre en page une proposition DOCX au lieu de faire de la technique
  - Perd des deals parce qu'un concurrent répond plus vite
  - Pas de cohérence entre les propositions de ses techniciens junior
- **Objectifs** :
  - Sortir une proposition technique pro en < 1h
  - Garder l'historique des versions pour chaque client
  - Industrialiser la production de devis sans perdre la qualité technique
- **Sensibilité prix** : Acceptera 50-100k FCFA/mois si l'outil lui fait gagner 1 deal/mois
- **Canal de découverte** : LinkedIn, WhatsApp groupes pro, bouche-à-oreille entre installateurs

### 2.2 Aminata — La consultante solaire indépendante (persona secondaire)

- **Âge** : 28-35 ans
- **Rôle** : Consultante / freelance technique solaire
- **Activité** : Missions pour ONG, PME, particuliers fortunés
- **Douleurs** :
  - Doit paraître pro face à de grands clients alors qu'elle est seule
  - N'a pas de templates DOCX bien faits
  - Galère à facturer son temps quand le client renégocie
- **Objectifs** : Avoir l'air d'un cabinet structuré, gagner du temps facturable
- **Sensibilité prix** : 20-40k FCFA/mois max sur plan solo
- **Canal** : TikTok pro, LinkedIn, groupes Facebook solaire Afrique

### 2.3 Ibrahim — Le technicien commercial senior (persona tertiaire)

- **Âge** : 30-40 ans
- **Rôle** : Chargé d'affaires dans une grosse boîte (type Wiinon, Ignite)
- **Douleurs** : Ses commerciaux sortent des propositions techniques bancales, il doit toutes les relire
- **Objectifs** : Standardiser la qualité, déléguer sans réviser
- **Sensibilité prix** : Plan Équipe (150k FCFA/mois) acceptable si gain de qualité mesurable
- **Canal** : Démo directe, prospection sortante

---

## 3. Proposition de valeur unique (UVP)

> **« Sortez une proposition technique solaire pro et brandée en 30 minutes, pas en 2 jours. »**

**3 promesses concrètes :**
1. **Dimensionnement hybride en 5 minutes** — adapté au réel africain (off-grid, hybride PV/groupe/réseau intermittent), pas un calculateur résidentiel européen.
2. **Proposition DOCX prête à envoyer** — couleurs de votre marque, logo, FCFA, normes UTE C15-712 + spécificités UEMOA, en français propre.
3. **Versionning automatique** — chaque révision client conservée, pas de "Devis_v3_final_FINAL.docx" sur le Drive.

**Pourquoi nous battons les alternatives :**

| Alternative | Limite |
|---|---|
| **Excel maison** | Pas de versionning, pas de DOCX auto, formules cassées |
| **PVsyst** | 756 €/an, juste un calcul, pas de proposition commerciale |
| **OpusFlow / Aurora Solar** | Pensés US/Europe, pas de hybride diesel, pas de FCFA |
| **Word + ChatGPT** | Pas de calcul, pas de cohérence technique, pas de branding |

---

## 4. Fonctionnalités MVP

### 🟢 MUST-HAVE (semaines 1-8 — sans ça, pas de MVP)

#### F1 — Authentification & multi-tenant
- Inscription email + mot de passe
- Connexion Google (rapide pour mobile)
- Notion d'**organisation** : un compte = une entreprise, plusieurs utilisateurs possibles
- Rôles : `owner`, `member`

#### F2 — Profil entreprise (branding)
- Upload du logo (PNG/SVG)
- Couleurs primaires/secondaires (color picker, ex : `#145523` + `#D4A017` pour Wiinon)
- Coordonnées (nom, adresse, téléphone, email, RCCM, IFU)
- Mentions légales / pied de page personnalisable

#### F3 — Création d'un projet
- Formulaire client : nom, contact, lieu d'installation, type (résidentiel / commercial / industriel / institutionnel / ONG)
- Géolocalisation (ville UEMOA + coordonnées GPS optionnelles pour irradiance)
- Notes libres

#### F4 — Saisie du besoin énergétique
**Deux modes au choix :**
- **Mode rapide** : conso totale journalière (kWh/jour) + autonomie souhaitée (jours)
- **Mode détaillé** : tableau d'appareils (libellé, puissance W, quantité, heures d'usage/jour, jour/nuit)
  - Calcul auto : conso journalière + pic de puissance
  - Bibliothèque pré-remplie : éclairage LED, frigo, climatiseur split, congélateur, pompe, TV, ordi, etc.

#### F5 — Moteur de dimensionnement hybride
- **Entrées** : conso journalière, autonomie, type de système (off-grid pur / hybride PV+groupe / hybride PV+réseau intermittent)
- **Données irradiance** : base statique par ville UEMOA (5-6 kWh/m²/jour selon zone — pas besoin d'API externe au MVP)
- **Calculs sortants** :
  - Puissance crête PV (kWc) avec marge configurable
  - Nombre de panneaux (selon Wp choisi : 450/550/610W)
  - Capacité batterie (kWh, avec DoD configurable Lithium 80% / Plomb 50%)
  - Puissance onduleur hybride (kVA)
  - Section de câble DC/AC indicative
- **Hypothèses ajustables** : rendement onduleur, pertes câblage, jours d'autonomie, DoD batterie, irradiance locale
- **Sortie écran** : carte récap avec le BOM (Bill of Materials)

#### F6 — Bibliothèque matériel
- Catalogue d'équipements : panneaux, onduleurs, batteries, structures
- Champs : marque, modèle, puissance, prix unitaire FCFA, fiche technique (URL/PDF)
- Pré-rempli avec ~30 références courantes (Jinko, Longi, Victron, Pylontech, Deye, Growatt, etc.)
- L'utilisateur peut ajouter ses propres références

#### F7 — Devis & coûts
- Sélection du matériel depuis la bibliothèque (auto-prérempli avec le résultat F5)
- Quantités modifiables
- Lignes additionnelles : main d'œuvre, transport, accessoires, marge
- Calcul TTC FCFA avec TVA configurable (18% UEMOA par défaut)

#### F8 — Génération DOCX
- **Le cœur du produit.** Un clic → fichier DOCX téléchargé
- Structure imposée :
  1. Page de garde brandée (logo, dégradé couleurs entreprise)
  2. Sommaire
  3. Contexte client
  4. Étude technique (méthode, hypothèses, irradiance retenue)
  5. Dimensionnement (tableaux : panneaux, batteries, onduleur, câblage)
  6. Schéma de principe (image SVG générée auto, version simple)
  7. Bordereau des prix
  8. Conditions générales (template éditable)
  9. Pied de page coordonnées
- Police, couleurs, logo = ceux du profil F2
- Tableaux propres (pas de magie XML manuelle — utiliser `python-docx` côté backend)

#### F9 — Versionning projet
- Chaque génération DOCX crée une **version horodatée** : `v1`, `v2`…
- Liste des versions visible dans le projet, avec note libre par version (ex : "client a demandé +2 jours d'autonomie")
- Téléchargement de n'importe quelle version passée

#### F10 — Liste des projets / dashboard simple
- Tableau : nom client, ville, puissance dimensionnée, montant, statut (`brouillon` / `envoyé` / `signé` / `perdu`), dernière version
- Filtres : statut, période, ville
- Recherche texte libre

---

### 🟡 NICE-TO-HAVE (semaines 9-12 si temps disponible)

- **N1** — Export PDF (en plus du DOCX)
- **N2** — Partage client via lien sécurisé (le client voit la proposition en ligne, signe digitalement)
- **N3** — Templates de devis multiples (résidentiel court / industriel long)
- **N4** — Schéma unifilaire SVG plus détaillé
- **N5** — Mode hors-ligne basique (PWA, cache des projets récents)

---

### 🔴 OUT OF SCOPE (Phase 2 ou plus tard — ne PAS faire au MVP)

- Suivi terrain mobile / planning équipes
- Reporting multi-sites consolidé (douleur Ignite — Phase 2)
- Monitoring post-installation
- Intégration Mobile Money pour paiement clients finaux
- API publique
- Multilingue anglais
- App mobile native (la PWA suffit)
- Marketplace de matériel
- CRM complet

> ⚠️ **Discipline produit** : tout ce qui n'est pas dans le MUST-HAVE attend. Si une feature te tente, ajoute-la au backlog Phase 2.

---

## 5. Stack technique recommandée

### 5.1 Frontend
- **Next.js 14+** (App Router) en TypeScript
- **Tailwind CSS** + **shadcn/ui** pour composants
- **React Hook Form + Zod** pour formulaires
- **TanStack Query** pour gestion data fetching
- **Recharts** pour visualisations simples (production estimée mensuelle)
- Déploiement : **Vercel** (free tier suffit pour MVP)

### 5.2 Backend
- **API Routes Next.js** (monolithe simple au MVP, micro-services plus tard)
- **Prisma ORM**
- **PostgreSQL** hébergé sur **Supabase** (auth + DB + storage incluse, free tier généreux)
- **Auth** : Supabase Auth (email + Google OAuth)

### 5.3 Génération DOCX
- **`docx`** (npm package `docx`) pour génération côté Node.js
- **OU** micro-service Python avec `python-docx` si tu préfères (tu as déjà l'expérience XML DOCX)
- Stockage des DOCX générés : **Supabase Storage**

### 5.4 Paiement (post-MVP immédiat)
- **CinetPay** ou **PayDunya** : agrégateurs Mobile Money (Orange Money, Wave, Moov, MTN) pour FCFA
- Stripe en backup pour clients internationaux

### 5.5 Infra & monitoring
- Vercel pour front+API
- Supabase pour DB+Auth+Storage
- **Plausible Analytics** ou **PostHog** (analytics légers, RGPD-friendly)
- **Sentry** free tier pour erreurs

### 5.6 Devops
- GitHub + GitHub Actions (CI basique)
- Préviews automatiques sur Vercel pour chaque PR
- Environnements : `dev`, `staging`, `prod`

### 💰 Coût mensuel estimé MVP

| Service | Coût |
|---|---|
| Vercel | 0 $ (Hobby) → 20 $ (Pro à partir de 50 users) |
| Supabase | 0 $ (Free) → 25 $ (Pro à partir de 500 MB) |
| Domaine | 12 $/an |
| CinetPay/PayDunya | Commission par transaction |
| **Total mois 1-3** | **~5-15 $/mois** |

---

## 6. Modèle de tarification

### 6.1 Plans

| Plan | Prix mensuel | Prix annuel (-20%) | Cible |
|---|---|---|---|
| **Découverte** | Gratuit | — | Aminata, étudiants, test |
| **Solo** | **25 000 FCFA** (~40 USD) | 240 000 FCFA | Consultant indépendant |
| **Pro** ⭐ | **75 000 FCFA** (~125 USD) | 720 000 FCFA | Installateur 1-5 personnes |
| **Équipe** | **180 000 FCFA** (~300 USD) | 1 728 000 FCFA | Installateur 6-20 personnes (Wiinon-like) |
| **Entreprise** | Sur devis (à partir de 500k FCFA/mois) | — | Multi-pays, ONG, bailleurs |

### 6.2 Limites par plan

| Feature | Découverte | Solo | Pro | Équipe |
|---|---|---|---|---|
| Projets actifs | 3 | 20 | Illimité | Illimité |
| Génération DOCX/mois | 5 (watermark SolarFlow) | 30 | Illimité | Illimité |
| Utilisateurs | 1 | 1 | 3 | 10 |
| Branding personnalisé | ❌ | ✅ | ✅ | ✅ |
| Versionning | 7 jours | Illimité | Illimité | Illimité |
| Support | Communauté | Email | Email + WhatsApp | Dédié |

### 6.3 Paiement
- **Mobile Money** prioritaire : Orange Money, Wave, Moov Money, MTN MoMo (via CinetPay)
- **Carte bancaire** secondaire (via CinetPay / Stripe)
- **Virement** pour plan Entreprise

---

## 7. Métriques de succès

### 7.1 KPI à 30 jours
- **150 inscriptions** plan Découverte
- **20 utilisateurs actifs hebdomadaires (WAU)**
- **5 clients payants** (Solo ou Pro)
- **MRR : 200 000 FCFA**
- **NPS** : > 30
- **Temps moyen pour générer 1ʳᵉ proposition** : < 30 minutes

### 7.2 KPI à 60 jours
- **400 inscriptions**
- **60 WAU**
- **15 clients payants**
- **MRR : 700 000 FCFA** (~1150 USD)
- **Churn mensuel** : < 10%
- **Au moins 1 client Équipe** signé

### 7.3 KPI à 90 jours
- **800 inscriptions**
- **120 WAU**
- **30 clients payants**
- **MRR : 1 500 000 FCFA** (~2500 USD)
- **2 témoignages clients vidéo** publiés
- **CAC < 30 000 FCFA / client payant**
- **Décision GO/NO-GO pour lever des fonds ou s'auto-financer**

### 7.4 KPI produit en continu
- Activation : % users qui génèrent leur 1ʳᵉ DOCX dans les 24h après inscription (cible : > 40%)
- Rétention W4 : % users actifs à 4 semaines (cible : > 25%)
- Net revenue retention (NRR) sur clients payants (cible : > 100%)

---

## 8. Roadmap 90 jours

### 📅 Semaines 1-2 — Setup & fondations
- Repo GitHub, Next.js + Supabase setup
- Auth (email + Google)
- Schéma DB Prisma : `User`, `Organization`, `Project`, `Version`, `Equipment`
- Page d'accueil basique + landing
- **Livrable** : login fonctionnel, page projet vide

### 📅 Semaines 3-4 — Cœur dimensionnement
- F3 (création projet) + F4 (saisie besoin)
- F5 (moteur dimensionnement hybride)
- F6 (bibliothèque matériel, 30 références pré-remplies)
- **Livrable** : un calcul complet bout-en-bout, affichage à l'écran

### 📅 Semaines 5-6 — Génération DOCX (semaine clé)
- F2 (profil entreprise / branding)
- F7 (devis + coûts FCFA)
- F8 (génération DOCX brandée) — **c'est LA feature qui doit tuer**
- Templates DOCX testés sur 5 cas réels Wiinon
- **Livrable** : un DOCX généré indistinguable d'une vraie proposition Wiinon

### 📅 Semaines 7-8 — Versionning, dashboard & polish
- F9 (versionning)
- F10 (dashboard projets)
- Onboarding nouveau user (3 écrans + 1 projet d'exemple)
- Corrections bugs / UX polish
- **Livrable** : MVP testable, déployé en prod, accessible sur `solarflow.app`

### 🚀 Semaine 9 — Lancement bêta privée
- Inviter **10 installateurs** ciblés (réseau Pascal : Wiinon, Ignite, contacts BF/Mali/Sénégal)
- Onboarding direct WhatsApp + appel vidéo
- Collecte feedback intensive (Notion ou Tally)

### 📅 Semaines 10-11 — Itération + paiement
- Corrections basées sur feedback bêta
- Intégration CinetPay (Mobile Money)
- Mise en place plans payants + page tarification
- Nice-to-have N1 (Export PDF) si demandé

### 🚀 Semaine 12 — Lancement public
- Annonce LinkedIn + WhatsApp + TikTok (voir Phase 3 marketing)
- Webinar gratuit "Comment générer une proposition solaire pro en 30 min"
- Objectif : **5 premiers clients payants**

---

## 9. Schéma DB de référence (Prisma)

```prisma
model Organization {
  id              String   @id @default(cuid())
  name            String
  logoUrl         String?
  primaryColor    String   @default("#145523")
  secondaryColor  String   @default("#D4A017")
  address         String?
  phone           String?
  email           String?
  rccm            String?
  ifu             String?
  legalFooter     String?
  plan            Plan     @default(DECOUVERTE)
  createdAt       DateTime @default(now())
  users           User[]
  projects        Project[]
  equipment       Equipment[]
}

model User {
  id             String   @id @default(cuid())
  email          String   @unique
  name           String?
  role           Role     @default(MEMBER)
  organizationId String
  organization   Organization @relation(fields: [organizationId], references: [id])
  createdAt      DateTime @default(now())
}

model Project {
  id             String   @id @default(cuid())
  organizationId String
  organization   Organization @relation(fields: [organizationId], references: [id])
  clientName     String
  clientContact  String?
  city           String
  latitude       Float?
  longitude      Float?
  projectType    ProjectType
  systemType     SystemType
  dailyConsumption Float
  autonomyDays   Float    @default(1)
  totalAmount    Float?
  status         ProjectStatus @default(BROUILLON)
  notes          String?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  appliances     Appliance[]
  versions       ProjectVersion[]
}

model Appliance {
  id          String  @id @default(cuid())
  projectId   String
  project     Project @relation(fields: [projectId], references: [id])
  label       String
  powerWatts  Float
  quantity    Int
  hoursPerDay Float
  isNightUse  Boolean @default(false)
}

model Equipment {
  id             String  @id @default(cuid())
  organizationId String
  organization   Organization @relation(fields: [organizationId], references: [id])
  category       EquipmentCategory  // PANEL, BATTERY, INVERTER, STRUCTURE, etc.
  brand          String
  model          String
  powerWp        Float?
  capacityKwh    Float?
  voltage        Float?
  unitPriceFcfa  Float
  datasheetUrl   String?
  isBuiltIn      Boolean @default(false)
}

model ProjectVersion {
  id          String   @id @default(cuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])
  versionNumber Int
  note        String?
  docxUrl     String
  pdfUrl      String?
  snapshot    Json     // état complet du calcul figé
  createdAt   DateTime @default(now())
  createdBy   String
}

enum Plan { DECOUVERTE SOLO PRO EQUIPE ENTREPRISE }
enum Role { OWNER MEMBER }
enum ProjectType { RESIDENTIEL COMMERCIAL INDUSTRIEL INSTITUTIONNEL ONG }
enum SystemType { OFFGRID HYBRIDE_GROUPE HYBRIDE_RESEAU }
enum ProjectStatus { BROUILLON ENVOYE SIGNE PERDU }
enum EquipmentCategory { PANEL BATTERY INVERTER STRUCTURE CABLE ACCESSORY }
```

---

## 10. Risques produit et mitigations

| Risque | Impact | Mitigation |
|---|---|---|
| Tu construis UN outil pour Wiinon (pas LE produit pour le marché) | Critique | Onboarder 3 installateurs externes en bêta avant lancement |
| Le DOCX généré n'est "pas assez beau" | Critique | 3 templates pré-testés, validation visuelle Wiinon avant lancement |
| Cycle de vente trop long → no revenue 6 mois | Élevé | Plan Découverte généreux + démos personnalisées dès semaine 9 |
| Bug calcul → mauvaise réputation | Critique | Suite de tests unitaires sur le moteur dimensionnement, comparaison avec PVsyst sur 10 cas |
| Concurrent lance avant toi | Modéré | Vitesse d'exécution : MVP en 8 semaines max, pas de perfection |
| Tu ne factures pas assez (syndrome "trop cher pour l'Afrique") | Élevé | Test A/B prix dès clients 6-10. Référence : un deal gagné = 100x le prix annuel |

---

## 11. Critères d'acceptation MVP (Definition of Done)

Le MVP est **"done"** quand :

1. ✅ Un installateur peut s'inscrire seul sans accompagnement
2. ✅ Il peut configurer son branding (logo + 2 couleurs) en < 5 minutes
3. ✅ Il peut créer un projet complet et générer un DOCX en < 30 minutes
4. ✅ Le DOCX généré est **indistinguable visuellement** d'une proposition manuelle Wiinon de qualité
5. ✅ Toutes les valeurs calculées sont **cohérentes à ±5%** avec un dimensionnement manuel sur 5 cas tests
6. ✅ 3 versions différentes d'un même projet sont navigables et téléchargeables
7. ✅ Le dashboard liste tous les projets avec leur statut
8. ✅ Aucune erreur bloquante sur les 3 navigateurs majeurs (Chrome, Edge, Safari mobile)
9. ✅ Temps de chargement < 3s sur connexion 3G
10. ✅ 5 utilisateurs réels ont généré au moins 1 DOCX en bêta

---

## 12. Pour Claude Code — Instructions de démarrage

```
Tu vas construire SolarFlow, un SaaS de génération de propositions techniques
solaires pour installateurs d'Afrique de l'Ouest francophone.

CONTEXTE
- Marché : installateurs solaires UEMOA (BF, Mali, Sénégal, CI, Bénin, Togo, Niger, Guinée)
- Langue : français
- Devise : FCFA
- Stack : Next.js 14 (App Router, TypeScript) + Supabase + Prisma + Tailwind + shadcn/ui

PRIORITÉS
1. Le DOCX généré est LA feature centrale. Investis 30% du temps dessus.
2. Le moteur de dimensionnement doit être correct techniquement (validé contre PVsyst).
3. UX en français, lisible, mobile-first (beaucoup d'users sur smartphone).

CONTRAINTES
- Tout en FCFA, jamais en EUR/USD par défaut
- Mode offline-friendly où possible (cache PWA)
- Pas de dépendance à une API externe critique (irradiance = base statique au MVP)

DÉMARRE PAR
1. Setup Next.js + Supabase + Prisma avec le schéma fourni dans le PRD
2. Auth (email + Google)
3. Page profil organisation (branding)
4. CRUD projet de base

Suis l'ordre exact de la roadmap. Ne saute pas une étape pour aller au DOCX.
```

---

*PRD SolarFlow MVP — Document de référence pour le développement.*
*Prochain document à produire : Plan marketing 30 jours (Phase 3).*
