# 📘 SENInfra — Formules et méthodes de calcul validées

Cette note centralise les modèles quantitatifs utilisés (ou à déployer) pour les mesures suivies dans SENInfra. Chaque section rappelle :

- **Objectif** : pourquoi la formule est utile pour l’observatoire national.
- **Formule** et définition de chaque terme.
- **Entrées requises** et sources de données.
- **Sortie / interprétation** pour nos tableaux de bord (infrastructures, projets, impact territorial, budgets, IA).

---

## 1. Pavement Condition Index (PCI) — ASTM D6433

- **Objectif** : quantifier l’état superficiel d’une route de 0 (échec) à 100 (excellent), norme largement utilisée par la FHWA/ASTM.
- **Formule**

  \[
  \text{PCI} = 100 - \sum_{i=1}^{n} (DV_i \times w_i)
  \]

  - \(DV_i\) : *Deduct Value* associé au type de détresse \(i\) (craquelures, orniérage, nids-de-poule) obtenu via les tables ASTM.
  - \(w_i\) : pondération (surface affectée ou longueur affectée / surface totale échantillonnée).

- **Entrées**
  - Relevés d’inspection terrain (photos, LiDAR, données IoT) pour identifier la gravité de chaque détresse.
  - Surface ou longueur du tronçon inspecté (stocks `infrastructures`).

- **Sortie & interprétation**
  - \(PCI \geq 85\) : excellent (surveillance légère).
  - \(70 \leq PCI < 85\) : bon (maintenance programmée).
  - \(55 \leq PCI < 70\) : moyen (maintenance préventive prioritaire).
  - \(PCI < 55\) : critique (intervention curative urgente).
  - Le score alimente `Infrastructure.risque` et les alertes Dashboard / Maintenance préventive (`/predictions/maintenance-preventive`).

---

## 2. Bridge Condition Index (BCI) — AASHTO / CAN CSA-S6

- **Objectif** : prioriser les ponts en fonction de la note structurelle de leurs composants.
- **Formule**

  \[
  \text{BCI} = \left( \frac{\sum_{j=1}^{m} (w_j \times r_j)}{\sum_{j=1}^{m} w_j} \right) \times 100
  \]

  - \(r_j\) : rating (0 à 9) du composant \(j\) selon l’AASHTO (tabliers, appuis, culées, équipement).
  - \(w_j\) : poids représentant l’importance structurelle du composant.

- **Entrées** : grilles d’inspection ponts (Direction des Routes, Ageroute) importées dans `infrastructures`.
- **Sortie** : BCI normalisé 0–100. Les seuils servent à renseigner `Infrastructure.etat` pour les ouvrages d’art.

---

## 3. Maintenance Priority Index (MPI) — FHWA Priority Rating

- **Objectif** : classer les segments à entretenir en combinant état, trafic et criticité socio-économique.
- **Formule**

  \[
  \text{MPI} = \alpha (100 - \text{PCI}) + \beta \cdot TI + \gamma \cdot CI
  \]

  - \(TI\) : *Traffic Index* (ex. logarithme du trafic moyen journalier, normalisé 0–100).
  - \(CI\) : *Criticality Index* (importance du corridor : logistique, accès services essentiels).
  - \(\alpha + \beta + \gamma = 1\). Recommandation Vision 2050 : \(\alpha=0.4,\ \beta=0.35,\ \gamma=0.25\).

- **Entrées**
  - PCI calculé ci-dessus.
  - Comptages trafic (ANSD, SONATEL data, radars ITS).
  - Cartographie des services et pôles économiques.

- **Sortie** : score 0–100. Au-delà de 70 ⇒ classé “Haute priorité” dans `Infrastructure.priorite`.

---

## 4. Densité d’infrastructures par population

- **Objectif** : indicateur d’impact territorial suivi dans `ImpactTerritorial.densite_infra`.
- **Formule**

  \[
  \text{Densité}_{r} = \frac{N_{\text{infra}, r}}{\text{Population}_r} \times 1000
  \]

  - \(N_{\text{infra}, r}\) : nombre d’infrastructures actives dans la région \(r\).
  - \(\text{Population}_r\) : population régionale (ANSD).

- **Entrées** : filtres `/api/infrastructures?region=r`, données population.
- **Sortie** : nombre d’infrastructures pour 1 000 habitants, affiché dans Territoire.jsx.

---

## 5. Indice d’accessibilité de Hansen

- **Objectif** : mesurer l’accès aux services essentiels (santé, éducation, marchés) pour l’indicateur `accessibilite`.
- **Formule**

  \[
  A_i = \sum_{k=1}^{K} \frac{O_k}{d_{ik}^{\beta}}
  \]

  - \(A_i\) : accessibilité du bassin \(i\).
  - \(O_k\) : “opportunité” (nombre de services, emplois) du centre \(k\).
  - \(d_{ik}\) : distance ou temps de trajet entre \(i\) et \(k\).
  - \(\beta\) : paramètre d’impédance (couramment 1 à 2).

- **Entrées**
  - Matrice origine-destination (travel time via OpenRouteService, HERE, Google).
  - Inventaire des services (ANSD, Ministères sectoriels).

- **Sortie** : score normalisé (0‑100) pour `ImpactTerritorial.accessibilite`. Plus \(A_i\) est élevé, meilleure est l’accessibilité.

---

## 6. Indice d’emploi lié aux infrastructures

- **Objectif** : quantifier l’effet d’un projet sur l’emploi régional (`ImpactTerritorial.emploi`).
- **Formule**

  \[
  \text{Emploi}_r = \frac{\sum_{p \in r} (FTE_p)}{\text{Population active}_r} \times 100
  \]

  - \(FTE_p\) : équivalent temps plein généré par le projet \(p\) pendant la construction ou l’exploitation.

- **Entrées** : base projets (`Projet.depense`, `Projet.avancement`) + coefficients sectoriels BAD/ILO pour convertir FCFA en emplois.
- **Sortie** : pourcentage de la population active bénéficiaire. Sert à comparer les régions dans Territoire.jsx.

---

## 7. Indice d’accès aux services (Service Availability Index, ONU-Habitat)

- **Objectif** : compléter `ImpactTerritorial.services`.
- **Formule**

  \[
  S_r = \frac{1}{n}\sum_{q=1}^{n} \frac{U_{rq}}{U_{q}^{\text{objectif}}} \times 100
  \]

  - \(U_{rq}\) : nombre d’unités de service \(q\) (centres de santé, postes, écoles) par 10 000 hab. dans la région \(r\).
  - \(U_{q}^{\text{objectif}}\) : norme nationale ou OMS (ex. 1 CS pour 10 000 hab.).

- **Entrées** : inventaires ministériels, données ANSD.
- **Sortie** : % de couverture; < 100 indique un déficit par rapport aux objectifs Vision 2050.

---

## 8. Taux d’exécution budgétaire et ratio dépenses/budget

- **Objectif** : alimenter `statistiques.projets`, `Dashboard.jsx` et suivi des projets.
- **Formules**

  \[
  \text{Taux d’exécution}_p = \frac{\text{Dépense}_p}{\text{Budget}_p} \times 100
  \]
  \[
  \text{Solde}_p = \text{Budget}_p - \text{Dépense}_p
  \]

- **Entrées** : `Projet.budget`, `Projet.depense`.
- **Sortie / interprétation** :
  - \(>100\%\) ⇒ dépassement.
  - \(80{-}100\%\) ⇒ sur la bonne trajectoire.
  - < 80 % avec retard ⇒ risque de gel de crédits.

---

## 9. Analyse bénéfice/coût (BCR) et valeur actuelle nette (VAN/NPV)

- **Objectif** : justifier les projets majeurs (ports, corridors) selon les guides BAD.
- **Formules**

  \[
  \text{BCR} = \frac{\sum_{t=0}^{T} \frac{B_t}{(1+r)^t}}{\sum_{t=0}^{T} \frac{C_t}{(1+r)^t}}
  \quad;\quad
  \text{NPV} = \sum_{t=0}^{T} \frac{B_t - C_t}{(1+r)^t}
  \]

  - \(B_t\) : bénéfices socio-économiques (temps gagné, coûts d’accidents évités).
  - \(C_t\) : coûts d’investissement et d’exploitation.
  - \(r\) : taux d’actualisation (balles du MEFP, typiquement 8–10 %).
  - \(T\) : horizon d’analyse (20–30 ans).

- **Entrées** : études trafic, données socio-économiques, CAPEX/OPEX.
- **Sortie** :
  - \(BCR > 1\) et \(NPV > 0\) ⇒ projet rentable.
  - Alimente `ImpactProjetResponse.retour_investissement`.

---

## 10. Retour sur investissement (ROI) & délai de rentabilité

- **Objectif** : indicateur simple pour le module Projets.
- **Formules**

  \[
  \text{ROI} = \frac{\text{Bénéfices cumulés} - \text{Investissement}}{\text{Investissement}} \times 100
  \]
  \[
  \text{Payback} = \min \{ t \mid \sum_{i=0}^{t} (B_i - C_i) \geq 0 \}
  \]

- **Entrées** : série des bénéfices annuels estimés, CAPEX.
- **Sortie** : ROI (%) et délai en années affichés dans `ImpactProjetResponse`.

---

## 11. Modèle de fiabilité Weibull pour la dégradation

- **Objectif** : alimenter les prédictions `/predictions/degradation` au-delà de la simulation aléatoire.
- **Formule**

  \[
  R(t) = e^{-(\frac{t}{\eta})^{\beta}} \quad;\quad \lambda(t) = \frac{\beta}{\eta} \left(\frac{t}{\eta}\right)^{\beta-1}
  \]

  - \(R(t)\) : probabilité de survie (pas de défaillance) jusqu’au temps \(t\).
  - \(\lambda(t)\) : taux de défaillance instantané.
  - \(\eta\) : paramètre d’échelle (durée caractéristique).
  - \(\beta\) : paramètre de forme (>1 ⇒ vieillissement accéléré).

- **Entrées** : historique des inspections (dates, PCI/BCI), conditions climatiques.
- **Sortie** : probabilité de dégradation sévère; convertie en “risque prédit” et “délai recommandé”.

---

## 12. Lissage exponentiel simple (SES) pour les coûts de maintenance

- **Objectif** : projeter `cout_maintenance` et budgets prévisionnels.
- **Formule**

  \[
  \hat{Y}_{t+1} = \alpha Y_t + (1 - \alpha)\hat{Y}_{t}
  \]

  - \(Y_t\) : coût observé à \(t\).
  - \(\hat{Y}_{t}\) : prévision pour \(t\).
  - \(0 < \alpha \le 1\) : coefficient de lissage (0.2–0.3 pour séries stables, >0.5 si forte variabilité).

- **Entrées** : historiques d’interventions (logs maintenance, exports PGI).
- **Sortie** : budgets 6–12 mois pour `/predictions/budget` avec indicateur `risque_depassement`.

---

## 13. Modèle de croissance bénéficiaires (Logistic Growth) pour Impact Projet

- **Objectif** : estimer `beneficiaires_estimes`.
- **Formule**

  \[
  B(t) = \frac{K}{1 + e^{-r(t - t_0)}}
  \]

  - \(K\) : capacité maximale (population desservie).
  - \(r\) : taux de diffusion (dépend de la vitesse de mise en service).
  - \(t_0\) : point d’inflexion (mois où 50 % des bénéficiaires sont atteints).

- **Entrées** : population cible, vitesse de connexion, calendrier projet.
- **Sortie** : trajectoire temporelle pour la rubrique “Bénéficiaires estimés”.

---

## 14. Indice d’équité territoriale (Theil simplifié)

- **Objectif** : suivre l’alignement Vision 2050 (réduction des disparités).
- **Formule**

  \[
  T = \sum_{r} s_r \ln\left(\frac{s_r}{p_r}\right)
  \]

  - \(s_r = \frac{\text{Investissements}_r}{\sum_r \text{Investissements}_r}\).
  - \(p_r = \frac{\text{Population}_r}{\sum_r \text{Population}_r}\).

- **Entrées** : montants budgétaires par région, population.
- **Sortie** : \(T=0\) ⇒ parfaite proportionnalité; plus \(T\) est élevé, plus les investissements sont concentrés. Sert de KPI stratégique (alerte si \(T > 0.1\)).

---

## 15. Indice de vulnérabilité climatique (IVC) pour routes exposées

- **Objectif** : intégrer résilience climatique dans la priorisation IA.
- **Formule** *(source : Banque Mondiale, “Climate Risk Screening Tool”)* :

  \[
  \text{IVC} = (E \times S) - AC
  \]

  - \(E\) : exposition (probabilité d’aléa climatique, ex. inondation 100 ans).
  - \(S\) : sensibilité (coefficients selon type d’infrastructure, matériaux).
  - \(AC\) : capacité d’adaptation (présence d’ouvrages de drainage, budgets de contingence).

- **Entrées** : cartes aléas (ANACIM), inventaire technique, budgets.
- **Sortie** : score 0–1 converti en supplément de risque dans `Infrastructure.risque` et dans le module IA.

---

## 16. Procédure d’utilisation dans SENInfra

1. **Ingestion des données**  
   - Inspection terrain → PCI/BCI.  
   - Statistiques socio-éco → densité, accessibilité, indices emploi/services.  
   - Budgets & chronogrammes projets → BCR, ROI, taux d’exécution.  
   - Séries historiques → Weibull & lissage.  

2. **Calcul batch ou temps réel**  
   - Scripts ETL (Prefect/Airflow) calculent les indices et stockent les résultats dans les colonnes SQL existantes (`Infrastructure`, `Projet`, `ImpactTerritorial`, `TendanceDegradation`).  

3. **Exposition API / UI**  
   - Les endpoints `/statistiques/*` et `/predictions/*` exposent les agrégations; le frontend consomme ces champs sans transformation supplémentaire.  

4. **Interprétation**  
   - Les seuils décrits ci-dessus alimentent les badges (bon/moyen/critique), les alertes et les recommandations IA cohérentes avec la Vision 2050 (résilience, équité territoriale, transition numérique).  

Cette documentation sert de référence commune aux équipes data/terrain/produit pour garantir la traçabilité des indicateurs publiés par SENInfra. Toute nouvelle métrique devra préciser norme, source des coefficients et seuils d’interprétation avant intégration dans le backend.
