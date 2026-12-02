# VIGIE — Arsenal Destiny 2

Site statique français pour consulter les Gardiens, rechercher des builds, sauvegarder des sets, partager une fiche de build par lien, déplacer/équiper des objets, consulter les rapports de raids et de donjons, et parcourir les membres de son clan Bungie. Les builds restent dans le stockage local du navigateur ; un lien de partage transporte une copie des éléments choisis, sans identifiant de compte.

## Hébergement

La version publique VIGIE est hébergée sur OpenAI Sites : https://vigie-destiny2.coppergrackle4.chatgpt.site. Le site reste statique et son relais Bungie, ses images de guide et les guides partagés restent servis par le Worker Cloudflare existant.

Le site GitHub Pages reste disponible en secours : https://nunuzethepoo.github.io/Destiny-2site/. Pour préparer le paquet statique, lance `node build-site.mjs` : il copie les pages et les assets web optimisés dans `dist/`.

## Connexion Bungie

Le Worker `vigie-bungie-api` de Cloudflare garde la clé API hors des pages publiques et relaie uniquement les appels Bungie nécessaires. Il autorise le domaine GitHub Pages configuré par `SITE_ORIGIN` ainsi que le domaine OpenAI Sites défini dans `worker.js`.

- Garde `BUNGIE_API_KEY` dans les secrets Cloudflare. Ne la place jamais dans un fichier du site.
- Le client OAuth public utilisé par le site est `56963`. Dans le portail Bungie, règle le type du client sur `Public` et autorise exactement `https://vigie-destiny2.coppergrackle4.chatgpt.site/oauth.html` comme adresse de retour. La clé API Cloudflare doit appartenir à cette même application. La page `oauth.html` affiche aussi l’adresse de retour active.
- Active `ReadDestinyInventoryAndVault`, `MoveEquipDestinyItems` et `Read Group/Clan Forums, Wall and Members` pour l’onglet Clan. N’ajoute pas de paramètre OAuth `scope` à l’URL.
- Si tu changes le Worker ou le domaine OpenAI, mets à jour `bungie-api.js` ou l’origine autorisée dans `worker.js`. Le relais Cloudflare préconfiguré peut être modifié dans la page Connexion.

Un client Bungie public ne reçoit pas de jeton de renouvellement. Si sa session expire, reconnecte-toi depuis `oauth.html`. Le jeton reste dans `sessionStorage` de l’onglet. Les builds restent dans `localStorage` : la page `sauvegarde.html` permet de les exporter depuis l’ancien domaine et de les importer sur le nouveau.
## Sécurité

- Les anciennes pages contenaient une clé API directement dans le JavaScript. Cette version les remplace par `bungie-api.js` et le relais `worker.js` ; assure-toi de publier les fichiers nettoyés.
- Désactive/régénère toute ancienne clé API qui a déjà été publiée dans le dépôt ou partagée. Ne mets jamais une clé API ni un client secret dans un fichier HTML, JavaScript, commit, capture ou message public.
- L’application ne modifie que les routes d’inventaire listées dans `worker.js`. Les mods reversibles passent par `InsertSocketPlugFree`; les actions avancées de Bungie ne sont pas exposées.

## Fichiers

- `index.html` — accueil Arsenal VIGIE.
- `oauth.html` — connexion OAuth Bungie avec le relais Cloudflare VIGIE préconfiguré.
- `bungie-api.js` — client navigateur, sans clé API.
- `worker.js` — relais Cloudflare.
- `vigie.css` et `vigie-shell.js` — thème commun et navigation des pages.
- `generateur.html` — recherche de builds par priorités de stats, exotique et bonus d’armure à 2 ou 4 pièces.
- `partager.html` et `builds-partage.js` — partage de builds par lien autonome et fiche publique récapitulative.
- `collection.html` et `collection.js` — catalogue des armes Bungie et recherche des rolls PvE recommandés par la liste communautaire Aegis.
- `raids.html` et `raids.js` — guides en français des raids, rôles, glossaire débutant, actions et erreurs à éviter, avec cartes communautaires ou captures réelles des salles créditées par rencontre.
- `rapports.html` et `activity-reports.js` — historiques Raid Report et Donjon Report, avec rapports PGCR Bungie.
- `clan.html` et `clan.js` — membres du clan connecté et rapports d’activités publics.
- `profil.html`, `armures.html`, `equiper.html`, `mods.html` — gestion de compte et d’équipement.
- `manifest.html`, `diagnostic*.html`, `bungie.html` — pages de diagnostic.



