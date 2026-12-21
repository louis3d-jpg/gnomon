# Gnomon

Application web d’éphémérides solaires, destinée aux amateurs de cadrans solaires.
Louis de Dinechin et Claude ont réalisé cette appli.

Adresse : https://louis3d-jpg.github.io/gnomon/

## Fonctions actuelles

- Heure solaire vraie, temps moyen local et heure légale
- Équation du temps (convention française : temps moyen moins temps vrai, positive le 1er janvier)
- Azimut (depuis le nord), hauteur sans réfraction, déclinaison, ascension droite
- Lever, midi vrai, coucher et durée du jour
- Position par GPS ou saisie manuelle, conservée sur l’appareil

Par défaut, le lever et le coucher correspondent au centre du Soleil à l’horizon géométrique. Une option applique la convention standard (bord supérieur et réfraction).

## Installer sur iPhone

Ouvrir l’adresse dans Safari, toucher Partager, puis « Sur l’écran d’accueil ».

L’application ne fonctionne pas encore hors ligne.

## Précision et limites

- Calculs d’après J. Meeus, *Astronomical Algorithms*, et VSOP87D tronqué.
- Les tests comparent les résultats à l’éphéméride JPL DE421, sur quelques lieux et dates entre 1990 et 2045.
- Les heures sont affichées dans le fuseau de l’appareil, même pour un lieu éloigné.
- Les cas proches du jour ou de la nuit polaire ne sont pas entièrement testés.

## La fin de la seconde intercalaire

L’heure légale repose sur l’UTC, donné par des horloges atomiques. L’heure solaire dépend de la rotation réelle de la Terre (UT1), qui est irrégulière. Jusqu’ici, des secondes intercalaires maintenaient l’écart entre UT1 et UTC sous 0,9 seconde.

Le 15 octobre 2026, la Conférence générale des poids et mesures a décidé de porter cet écart maximal à 3 600 secondes, à partir du 20 mai 2027. Il n’est donc plus prévu d’ajouter de secondes intercalaires avant très longtemps, et l’écart pourra s’accumuler.

L’application considère que l’heure de l’appareil (UTC) est égale à UT1. À mesure que l’écart grandira :

- l’heure solaire vraie, le temps moyen local, l’azimut, la hauteur, le lever, le midi vrai et le coucher seront décalés ;
- une seconde d’écart correspond à 15 secondes d’arc de rotation, soit environ 0,004° ;
- au-delà de 2,4 secondes, l’objectif de 0,01° sur l’angle horaire ne sera plus tenu ;
- une minute d’écart représenterait 0,25°.

L’équation du temps n’est pratiquement pas concernée.

Correction prévue : ajouter un réglage « UT1 − UTC », à partir des valeurs publiées par l’IERS (https://www.iers.org). Les tests actuels prennent leurs instants de référence en UT1 et ne détectent donc pas cet écart.

## Vie privée

Aucune donnée n’est collectée par l’application. La position reste sur l’appareil. Le site est hébergé par GitHub, qui peut enregistrer des informations techniques sur les visites.

## Développement

    npm ci
    npm test
    npm run dev
