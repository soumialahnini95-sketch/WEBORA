# Webora Studio • version de prévisualisation

La branche preview/webora-studio-2026 ajoute le dossier studio. La racine, le domaine et la campagne Black Friday de main restent en place. Ne pas publier le dossier de travail entier sur GitHub Pages.

## Ouvrir le site

Dans le ZIP, ouvrir dist/index.html. Pour accéder aussi à l’éditeur, ouvrir un terminal dans le dossier studio et exécuter la commande suivante.

    python3 -m http.server 8080 --directory dist --bind 127.0.0.1

Ouvrir http://127.0.0.1:8080/ et http://127.0.0.1:8080/admin.html. Le fichier Webora_Apercu.html autonome est destiné à la navigation publique hors ligne. Le test PageSpeed, les sites externes et les liens de contact nécessitent Internet. Les liens WhatsApp et téléphone pointent vers le numéro présent dans le dépôt.

## Construire depuis les sources GitHub

Utiliser Python 3.10 ou supérieur, Pillow et lxml, ainsi que Node 20 ou supérieur pour les tests. Depuis studio, lancer les commandes suivantes.

    python3 -m venv .venv
    source .venv/bin/activate
    python3 -m pip install Pillow lxml
    python3 build.py
    python3 preview.py
    python3 check.py
    node test.cjs

Le générateur lit les captures dans ../black-friday/index.html et les images dans ../assets. Les fichiers nécessaires sont aussi fournis dans le ZIP. Le dossier dist contient le résultat statique. Le classeur fourni est un export de keywords.json. La régénération facultative avec workbook.mjs requiert @oai/artifact-tool.

## Modifier le contenu

- settings.json contient les prix Starter et Business. La valeur null représente le devis Premium. Les prix sont indicatifs et à confirmer avant diffusion. Les options extras utilisent les numéros 0 paiement, 1 réservation, 2 WhatsApp, 3 formulaire, 4 espace client, 5 tableau de bord, 6 langues, 7 SEO, 8 catalogue et 9 3D. Les valeurs sont les suppléments en DH. Sans tarif, une option supplémentaire est renvoyée au devis.
- Dans admin.html, choisir une page, modifier son titre et sa présentation puis garder la modification. Exporter settings.json et remplacer uniquement la configuration source avant de reconstruire. Cet éditeur local ne peut pas publier. Ne mettre aucun secret dans ce fichier public.
- data.txt contient les services, métiers et introductions des articles en FR, EN et AR. guides.txt contient deux paragraphes par article. Conserver l’ordre des lignes. cities.txt contient les cas locaux proposés. faq.txt regroupe les questions et réponses. home.tpl contient les blocs de l’accueil. Les projets et leurs captures sont associés dans build.py.
- La comparaison avant/après est une illustration. Les cadres d’appareils utilisent la perspective CSS et des captures recadrées. Les trois écrans ne représentent pas des versions mobiles vérifiées. Seuls les projets dont le dépôt fournit une capture sont illustrés. Les articles sont des guides courts à développer avec des sources et des cas confirmés avant indexation.

## CRM, consentement et audit

live est désactivé dans le ZIP. Le formulaire vérifie le parcours sans écrire de données. La connexion CRM et les balises sont désactivées. Aucune migration n’est nécessaire pour reprendre les six statuts existants de maquette_requests. En production, admin.html utilise Supabase Auth, current_crm_role et les politiques administrateur. Les données de session sont conservées en mémoire. Les droits doivent être testés avec un compte de test. L’export CSV pour Excel porte sur 1 000 demandes au maximum. Les liens vers les logos remplacent le transfert de fichiers. Ne pas transmettre de données médicales ou sensibles.

Pour le suivi des neuf étapes et des devis chiffrés, relire supabase.sql et le tester sur une copie isolée. Il ajoute webora_suivi et ses politiques sans réécrire maquette_requests. Après validation seulement, activer extendedCRM dans settings.json. L’étape commerciale est indépendante du statut historique du CRM. Ne jamais placer une clé de service ou un mot de passe dans le site.

Le bouton de mesure en pied de page propose un consentement explicite. Vérifier le conteneur GTM existant et ses destinations avant activation. Événements disponibles dans dataLayer après accord et activation de live — view_work, view_prices, phone, whatsapp, mockup_start, simulator, audit, generate_lead, mockup_sent, quote_sent et audit_sent. Ne compter qu’une fois une conversion. La configuration des balises GA4, Ads, Meta et TikTok et la validation Search Console ne sont pas effectuées. Aucun achat publicitaire. Sans clé psi, l’audit ouvre le service PageSpeed officiel. Pour intégrer ses notes, utiliser une clé navigateur limitée à cette API, aux domaines autorisés et à un quota, ou un proxy serveur. Ne jamais exposer de clé privée.

## Mise en production ultérieure

1. Tester la navigation, le RTL, les formulaires, les droits et les performances sur une préproduction isolée. Vérifier tarifs, droits des visuels, mentions légales, politique de confidentialité, coordonnées et consentement. Établir les redirections des anciennes URL et conserver les chemins de campagne existants.
2. Après accord de publication, basculer live à true dans une copie de travail, reconstruire et refaire les contrôles. Ce réglage active les appels et l’indexation. Garder les pages trop courtes hors de l’index jusqu’à enrichissement éditorial.
3. Préparer un artefact Pages qui contient le contenu de dist à sa racine ainsi que les anciennes pages et ressources nécessaires. Préserver la branche main et sauvegarder le dernier déploiement. Ne pas remplacer la production sans revue.
4. Dans GitHub Pages, conserver le domaine weboraagency.online et son fichier CNAME. Contrôler HTTPS et les URL publiques avant de soumettre sitemap.xml dans Search Console. Si un incident apparaît, rétablir l’artefact précédent.

## Portfolio et rappel gratuit

Les six projets retenus sont listés dans projects.txt. Les visuels associés se trouvent dans assets.

Le bouton de rappel ouvre un formulaire sur chaque page. En mode live, les demandes sont enregistrées dans maquette_requests avec la source webora-callback-fr, -en ou -ar. Le créneau correspond à l’heure marocaine et dépend de la disponibilité de l’équipe. Le rappel est effectué manuellement. L’événement callback_requested suit la confirmation. Lancer node test-callback.cjs pour les tests simulés.

Les associations des projets aux services et articles ainsi que les conseils dans les trois langues se modifient dans examples.txt. Les cartes et les liens sont générés par showcase.py.

Le parcours court utilise quick.tpl et quick.js. Le formulaire en six étapes est réservé à la simulation et au devis détaillé. Les exemples par ville sont définis dans local.txt. Exécuter node test-quick.cjs pour vérifier les demandes express.

## Parcours commercial et visites vidéo

Les composants advisor.tpl, agency.tpl et trust.tpl portent la recommandation de formule, la présentation et le parcours de création. Le conseiller applique des règles locales dans quick.js, sans envoi à un service tiers. La checklist est générée dans la langue de la page au format texte. Exécuter node test-guide.cjs pour contrôler les choix de formule.

Les six visites utilisent les captures fournies. Les vidéos sont précompilées. Pour les reconstruire, exécuter python3 films.py avec FFmpeg et Pillow après une première génération, puis relancer build.py et preview.py. studies.txt contient les cas présentés et labs.txt les exercices du journal. Les chiffres commerciaux doivent rester absents tant que leur source et leur publication ne sont pas validées. Le comparateur est une simulation.
