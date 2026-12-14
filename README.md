<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg">
    <img alt="vitrine-silicium" src="docs/logo-light.svg" width="520">
  </picture>
</p>

<p align="center"><b>Site vitrine d'atelier de réparation, trilingue FR/EN/AR : estimateur de devis et suivi par ticket.</b></p>

<p align="center">
  <a href="https://silicium-demo.netlify.app"><img alt="démo: en ligne" src="https://img.shields.io/badge/d%C3%A9mo-en%20ligne-4338ca?style=for-the-badge&labelColor=1f2328"></a>
  <img alt="langues: FR · EN · AR" src="https://img.shields.io/badge/langues-FR%20%C2%B7%20EN%20%C2%B7%20AR-3a4048?style=for-the-badge&labelColor=1f2328">
</p>

<p align="center">
  <a href="#lancer">Lancer</a> •
  <a href="#adapter-à-un-vrai-client">Adapter à un vrai client</a> •
  <a href="#photos">Photos</a>
</p>

Quatrième site vitrine du portfolio freelance. **Établissement fictif** (Tanger) : adresse,
téléphone, tarifs et tickets de suivi sont des exemples, et le pied de page le dit.

| Demande récurrente d'un réparateur | Où c'est dans le site |
|---|---|
| Français, anglais **et arabe** | sélecteur FR / EN / عربي ; l'arabe retourne toute la page (`dir="rtl"`) ; `?lang=ar` dans l'adresse |
| « Combien pour mon écran ? » | **estimateur** : appareil → panne → fourchette de prix, délai, garantie, et une précision honnête quand il le faut (oxydation = pas de garantie, données = rien à payer si rien n'est récupéré) |
| Devis par WhatsApp | le message est composé avec l'appareil, le modèle tapé, la panne, la fourchette affichée et le mode de dépôt (atelier ou coursier) |
| « Où en est ma réparation ? » | **suivi par numéro de ticket** : reçu → diagnostic → en réparation → prêt ; accepte `2041`, `sil 2041` ou `SIL-2041` |
| Rassurer avant de confier un téléphone | « La méthode » (diagnostic gratuit, devis ferme, réparation, test) et « Nos engagements » (données, pièce rendue, pas d'accord pas de réparation) |
| « Modifier moi-même les prix » | **tout le contenu est dans `content.js`** : appareils, pannes, fourchettes, délais, garanties, horaires, textes des trois langues |
| Avis clients « si disponibles » | section masquée tant que `reviews` est vide — on n'invente pas d'avis |

## Le suivi est une démonstration

Les tickets `SIL-2041`, `SIL-2077` et `SIL-2090` sont écrits dans `content.js`. Pour un vrai client,
ils viendraient de son logiciel de caisse ou d'un tableur partagé (une feuille Google publiée en CSV
suffit) : seule la fonction qui cherche le ticket change, l'affichage reste le même.

## Lancer

Aucune installation : servir le dossier (`npx http-server`) et ouvrir l'adresse affichée.

## Adapter à un vrai client

1. `content.js` → `config.whatsapp` (indicatif sans « + »), `phone`, `email`, `courierFee`.
2. `devices` : appareils et pannes ; `min` / `max` en dirhams (`max: null` = « à partir de »),
   `warranty` en mois (0 = aucune, à expliquer dans `note`).
3. `tickets` : brancher sur la vraie source, ou vider et retirer la section.
4. Photos : remplacer `assets/photos/` (WebP ~1 600 px), puis **vider `credits`**.
5. Retirer « établissement fictif » de `footer.demo` et `info.addressText`.

## Choix de conception — distinct des trois autres vitrines

- **Sujet → la carte électronique.** La base ui-ux-pro-max propose pour un service technique le bleu
  « professionnel » et un orange d'urgence : c'est le bleu SaaS par défaut. Retenu : papier technique
  quadrillé, **vert du vernis** des circuits pour les sections sombres, **cuivre** des pistes, marquages
  sérigraphiés.
- **Formes** : cartes en forme de **puce** (broches sur les côtés, repère U1…U4 avec point de la
  broche 1), sections repérées **J1 à J7** comme des connecteurs, la méthode posée sur une **piste**
  avec ses **vias**, l'estimateur lu sur un **écran de multimètre** (chiffres verts LED).
- **Typographie** : JetBrains Mono (repères, prix, numéros) + IBM Plex Sans ; Noto Kufi Arabic +
  Noto Sans Arabic en arabe.
- **Contrastes mesurés** : encre/papier 15,0 · gris/papier 5,8 · cuivre foncé/papier 5,4 · blanc/cuivre
  foncé 6,0 · sérigraphie/vernis 8,7 · LED/vernis 5,4 · ambre/vernis 5,0. Le cuivre vif (3,3 sur papier,
  2,7 sur vernis) ne porte aucun texte courant.
- **Arabe** : la fourchette s'écrit avec la devise une seule fois et sans sens forcé, pour que le
  navigateur l'ordonne de droite à gauche (« 350 – 1.500 درهم ») ; les mois s'accordent
  (شهر واحد، شهران، 6 أشهر، 12 شهرًا).
- Accessibilité : lien d'évitement, focus visible (ambre sur fond vert), choix en boutons radio
  utilisables au clavier, résultat de l'estimateur et du suivi annoncés (`aria-live`), étape en cours
  marquée `aria-current="step"`, cibles ≥ 44 px, animation de la LED coupée si `prefers-reduced-motion`.

## Photos

7 photos Wikimedia Commons (CC BY, CC BY-SA), auteurs crédités en pied de page ; détail dans
`assets/photos/credits.json`. Aucune ne montre une enseigne réelle (photos de boutiques nommées écartées).

## Vérifié le 10/11/2026

- Bureau 1 280 px en français ; mobile 375 px en arabe, sans défilement horizontal.
- Estimateur : ordinateur → « Lent : passage au SSD » → 600 – 1 400 DH, 1 jour, 12 mois ; message
  WhatsApp avec modèle et coursier ; smartphone → données → « à partir de 400 DH », aucune garantie.
- Suivi : `sil 2041` → SIL-2041 « en réparation » ; `2077` → « prêt » ; `9999` → message d'absence.
- Frise et piste mesurées : étiquettes alignées, piste du centre de la 1re via au centre de la 4e.
- Les trois langues ont exactement les mêmes 102 clés de traduction.
