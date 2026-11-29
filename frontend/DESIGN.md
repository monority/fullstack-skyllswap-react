# DESIGN.md — SkyllSwap

Référence design du frontend. Toute nouvelle UI suit ces conventions ; les
écarts se corrigent, ils ne s'accumulent pas.

## Produit & ton

SkyllSwap est une plateforme **d'échange de compétences entre pairs** :
gratuit, local, humain. Le ton est **tutoyé, direct, sans jargon** — on parle
d'apprentissage, pas de « matching algorithmique ». Un « match » est un profil
dont les compétences complètent les tiennes ; le terme est toujours expliqué
au premier usage d'un écran.

## Modes par surface

| Surface                                                              | Mode     | Implication                                                                    |
| -------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------ |
| Landing (`/`)                                                        | Persuade | Contenu réel (étapes, exemple d'échange, stats), pas de widgets ops            |
| Dashboard (`/home`, `/matches`, `/skills`, `/profile`, `/messaging`) | Operate  | Densité et scanabilité : le contenu d'abord, zéro héros qui reformule le titre |

## Thème

Dark-only (Vercel/shadcn-like), accent violet `--primary`.

- **Tokens** : tout passe par les variables HSL de `base.css` — jamais de
  couleur brute dans un composant.
- **Espacement** : échelle `--space-*` (4px). **Radii** : `--radius-*`.
- **Typographie** : Inter, `--text-*` ; titres avec letter-spacing négatif.
- **Contraste** : texte < 16px sur fond teinté → vérifier le AA (4.5:1) ;
  éclaircir la couleur du texte plutôt que grossir le badge.

## Layout

- Dashboard : sidebar (identity + nav) + `main-section` (header + body).
- **Pas de héros de page** : la `main-section__header` porte le titre ; les
  compteurs vont dans le body, pas dans une carte de présentation.
- L'identité de l'utilisateur n'apparaît qu'une fois (header + sidebar).

## Composants

- **Button** : variantes `primary`/`secondary`, tailles `sm`/`default` ;
  largeur naturelle (pas de `flex: 1` forcé).
- **SkillsPicker** : chips + suggestions du catalogue (popularité affichée),
  Entrée pour ajouter, nouvelle compétence = création côté serveur.
- **Match row** : nom > score (title explicatif) > meta une seule fois >
  **vraies compétences** ↑ Te donne / ↓ Cherche > CTA avec `aria-label`
  nominatif.
- **Alertes** : `.hint` (succès, `role="status"`) vs `.hint--error`
  (échec, `role="alert"`, couleur destructive) — jamais le même style.
- **États vides** : toujours un message + une action concrète.

## Accessibilité (plancher)

- Nav mobile : labels **visibles** (tab bar), `aria-current` sur l'actif.
- Chaque bouton d'action porte son contexte (`aria-label="Contacter {nom}"`).
- Le statut système est annoncé (`role="status"`/`"alert"`, `aria-busy`).
- `:focus-visible` global 2px — ne jamais retirer.

## Copy

- Tutoiement uniforme, phrases courtes, accents corrects.
- Un terme technique (« match », « compatibilité ») = une définition à
  portée de clic ou dans l'état vide de l'écran.
