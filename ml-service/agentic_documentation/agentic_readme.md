# **Implémentation d'agents IA pour senInfra**

## 1. **Objectifs :**
***L'objectif principale est de pouvoir à travers un chatbot, obtenir des informations détaillées sur les projets et leur gestion de façon trés fluide mais aussi d'obtenir des informations détaillées sur les infrastructures***
### Moyens de communications avec le chatbot :
- Messages textes
- Chat vocal
### Fonctionnalités sous-jacentes :
#### a. Traitement de requêtes textuelles/vocales :
##### Objectif:
émettre des requêtes au chatbot en langage humain et obtenir un traitement précis de manière fluide et rapide.
##### Exemples:
* *Combien de ponts existe t-il dans la zone X;* (statistiques)
* *quel est l'état de la route K* (état de l'infra)
* *quel sera l'état probable de la route K dans 'x' temps* (analyse prédictive)
* *Montre moi les images du pont Y* (cartographie)
* *Où en est le projet Z* (suivi de projet)
* *Quel est l'impact de la création d'un nouveau Pont à Pikine* (simulation d'impact)
#### b. Génération de rapports spécifiques :
##### Objectif:
obtenir de rapports sous forme de documents 
##### Exemples:
* *je veux un rapport sur le chantier X;* (rapport de suivi projet X)

## 2. **Méthodes d'implémentations :**
📄 **Voir document détaillé :** [METHODES_IMPLEMENTATION.md](./METHODES_IMPLEMENTATION.md)

**Résumé des approches proposées :**

### A. Architectures système
1. **LLM Cloud + API Backend** (OpenAI GPT-4o / Claude 3.5 Sonnet)
   - 👍 Qualité NLU maximale, setup rapide
   - 👎 Coûts récurrents ($300-900/mois)

2. **LLM Local + API Backend** (Llama 3.1 / Mistral 7B)
   - 👍 Coût tokens = 0, données locales
   - 👎 Nécessite GPU (RTX 4090), qualité inférieure

3. **Architecture Hybride** (recommandée)
   - 👍 Optimise coûts (80% local, 20% cloud)
   - 👎 Complexité architecture

### B. Solutions NLU/LLM
- **OpenAI GPT-4o** : $2.50/1M tokens input
- **Claude 3.5 Sonnet** : $3/1M tokens (meilleur raisonnement long contexte)
- **Llama 3.1 8B** : Gratuit, local, 75% qualité GPT-4
- **Mistral 7B** : Excellent français, Apache 2.0 license

### C. RAG (Retrieval Augmented Generation)
- **LangChain + Pinecone** : Cloud, $70-200/mois
- **LlamaIndex + ChromaDB** : Local, gratuit, embeddings français

### D. Frameworks d'agents
- **LangGraph** (recommandé) : Graphes d'état, cycles, mémoire
- **Custom FastAPI** : Simple, WebSocket temps réel

### E. Speech (Vocal)
- **STT** : OpenAI Whisper API ($0.006/min) ou Faster-Whisper (local)
- **TTS** : OpenAI TTS ($15/1M chars) ou Coqui TTS (local, gratuit)

### F. Génération rapports
- **ReportLab** : PDF Python
- **Jinja2 + WeasyPrint** : HTML → PDF (plus flexible)

## 3. **Méthode retenue et justification :**

### 🏆 Architecture recommandée : **Approche hybride progressive**

#### Phase 1 - MVP (2-3 semaines) : Cloud 100%
**Stack sélectionné :**
```yaml
LLM: Claude 3.5 Sonnet + GPT-4o
Framework: LangGraph
Vector DB: Pinecone
Embeddings: OpenAI text-embedding-3-large
STT/TTS: OpenAI APIs
Rapports: WeasyPrint + Jinja2
```

**Justifications :**
1. ✅ **Time-to-market minimal** : Démo fonctionnelle en 3 semaines vs 8+ semaines avec local
2. ✅ **Qualité maximale** : Claude Sonnet = meilleur pour rapports complexes, GPT-4o = conversation fluide
3. ✅ **Budget MVP raisonnable** : $300-500/mois acceptable pour validation concept
4. ✅ **Focus métier** : Équipe se concentre sur logique business, pas sur infra GPU
5. ✅ **Réduction risque** : Prouve valeur avant investissement GPU ($2k+)

**Coût estimé Phase 1 :**
- Développement : 40-60 jours × $300/jour = $12k-18k
- APIs (3 mois) : $500/mois × 3 = $1.5k
- Pinecone (3 mois) : $70/mois × 3 = $210
- **Total : ~$14k-20k**

---

#### Phase 2 - Optimisation (après 3-6 mois) : Migration hybride
**Ajouts :**
- LLM Local : Llama 3.1 8B pour 80% requêtes simples
- Vector DB : Migration Pinecone → ChromaDB
- STT/TTS : Migration OpenAI → Faster-Whisper + Coqui

**ROI :**
- 🎯 Réduction coûts 60-80% (de $500/mois à $100/mois)
- 🎯 Latence -50% sur requêtes simples
- 🎯 Privacy renforcée
- 🎯 Break-even à 12 mois

**Investissement Phase 2 :**
- GPU RTX 4090 : $1,800 (one-time)
- Migration : 15 jours × $300 = $4.5k
- **Total : ~$6.3k**

---

### Pourquoi pas 100% local dès le début ?

❌ **Risques évités :**
1. Délai supplémentaire (5-6 semaines setup GPU + modèles)
2. Qualité NLU inférieure dès départ → mauvaise 1ère impression stakeholders
3. Investissement GPU avant validation besoin réel
4. Complexité technique ralentit itérations
5. Wolof quasi impossible avec modèles locaux actuels

✅ **Avantages approche progressive :**
1. Validation rapide avec meilleure tech
2. Feedback utilisateurs guide optimisations Phase 2
3. Budget étalé dans le temps
4. Option pivot si adoption faible (pas bloqué avec GPU)

## 4. **Procédure d'implémentation :**

### PHASE 1 - MVP CLOUD (Semaines 1-3)

#### Semaine 1 : Backend Chatbot Service
**Objectifs :**
- ✅ Service FastAPI autonome
- ✅ WebSocket chat temps réel
- ✅ Intégration Claude 3.5 + GPT-4o
- ✅ Function calling pour 5 outils de base

**Tâches détaillées :**
1. Créer `sen-infra/backend-chatbot/` (nouveau service)
   ```
   backend-chatbot/
   ├── main.py              # FastAPI app
   ├── agents/
   │   ├── langgraph_agent.py    # LangGraph workflow
   │   └── tools.py              # Function calling tools
   ├── services/
   │   ├── llm_service.py        # Claude/GPT clients
   │   └── backend_client.py     # API client vers backend principal
   └── config.py
   ```

2. Implémenter 5 tools prioritaires :
   - `get_infrastructure_stats(region, type)` → `/api/statistiques`
   - `get_infrastructure_state(infra_id)` → `/api/infrastructures/:id`
   - `predict_degradation(infra_id, months)` → ML service
   - `simulate_impact(type, region, budget)` → `/api/predictions/impact`
   - `get_project_status(project_id)` → `/api/projets/:id`

3. LangGraph agent avec état :
   ```python
   State = {
       "messages": list,        # Historique conversation
       "current_query": str,    # Requête actuelle
       "extracted_params": dict,# Paramètres extraits
       "tool_results": list,    # Résultats API calls
       "response": str          # Réponse finale
   }
   ```

4. WebSocket endpoint `/ws/chat`

**Livrables :**
- ✅ API `/ws/chat` fonctionnelle
- ✅ Tests unitaires 5 tools
- ✅ README backend-chatbot

---

#### Semaine 2 : Frontend + RAG
**Objectifs :**
- ✅ Interface chat frontend
- ✅ RAG avec Pinecone
- ✅ Tests 50 requêtes type

**Tâches détaillées :**
1. Composant React `ChatBot.jsx`
   - Input textuel + bouton vocal
   - Historique conversation
   - Indicateurs chargement
   - Affichage résultats structurés (tableaux, KPIs)

2. WebSocket client
   ```javascript
   const ws = new WebSocket('ws://localhost:8001/ws/chat');
   ws.send(JSON.stringify({message: "Combien de ponts à Dakar?"}));
   ```

3. Indexation documents Pinecone :
   - GUIDE_FORMULES_CALCUL.md
   - Documentation normes construction
   - FAQs procédures ministère
   - Historiques 20 projets type

4. Tests qualité :
   - 20 requêtes statistiques
   - 15 requêtes état infrastructure
   - 10 simulations impact
   - 5 prédictions

**Livrables :**
- ✅ Composant ChatBot intégré dashboard
- ✅ 500+ chunks indexés Pinecone
- ✅ Rapport tests (taux compréhension >80%)

---

#### Semaine 3 : Vocal + Rapports + Finitions
**Objectifs :**
- ✅ STT/TTS fonctionnels
- ✅ Génération rapports PDF basiques
- ✅ Monitoring + déploiement

**Tâches détaillées :**
1. Speech-to-Text :
   ```python
   @app.post("/stt")
   async def transcribe(audio: UploadFile):
       response = await openai_client.audio.transcriptions.create(
           model="whisper-1",
           file=audio.file,
           language="fr"
       )
       return {"text": response.text}
   ```

2. Text-to-Speech :
   ```python
   @app.post("/tts")
   async def synthesize(text: str):
       response = await openai_client.audio.speech.create(
           model="tts-1-hd",
           voice="nova",
           input=text
       )
       return Response(content=response.content, media_type="audio/mpeg")
   ```

3. Génération rapports :
   - Template Jinja2 rapport projet
   - Intégration données backend
   - Export PDF WeasyPrint
   - Tool `generate_report(project_id, format="pdf")`

4. Monitoring :
   - Logs structurés (JSON)
   - Métriques Prometheus :
     - `chatbot_requests_total`
     - `chatbot_response_time_seconds`
     - `chatbot_llm_tokens_total`
     - `chatbot_errors_total`

5. Docker Compose :
   ```yaml
   chatbot:
     build: ./backend-chatbot
     ports:
       - "8001:8001"
     environment:
       - OPENAI_API_KEY=${OPENAI_API_KEY}
       - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
       - PINECONE_API_KEY=${PINECONE_API_KEY}
       - BACKEND_API_URL=http://backend:8000
     depends_on:
       - backend
   ```

**Livrables :**
- ✅ Chat vocal bidirectionnel
- ✅ Génération 3 types rapports (projet, infrastructure, simulation)
- ✅ Dashboard Grafana monitoring
- ✅ Documentation utilisateur

---

### PHASE 2 - OPTIMISATION LOCALE (Semaines 4-10)

#### Semaines 4-5 : Setup infrastructure GPU
1. Acquisition GPU RTX 4090
2. Installation serveur (Ubuntu 22.04 + CUDA 12.1)
3. Déploiement vLLM + Llama 3.1 8B
4. Benchmarks latence/qualité

#### Semaines 6-7 : Migration hybride
1. Router intelligent :
   ```python
   def route_query(query: str) -> str:
       complexity = analyze_complexity(query)
       if complexity < 0.3:  # Simple stats
           return "local_llm"
       else:  # Rapports, analyses
           return "cloud_llm"
   ```
2. Migration ChromaDB
3. Tests A/B local vs cloud

#### Semaines 8-9 : Speech local
1. Faster-Whisper deployment
2. Coqui TTS fine-tuning voix FR
3. Tests latence

#### Semaine 10 : Optimisations finales
1. Caching Redis réponses fréquentes
2. Batch embeddings
3. Monitoring coûts

**ROI attendu :**
- Coûts mensuels : $500 → $80-100 (économie 80%)
- Latence P95 : 1200ms → 400ms (amélioration 67%)

---

### PHASE 3 - ENRICHISSEMENTS (Semaines 11+)

#### Fonctionnalités avancées :
1. **Mémoire long-terme** : PostgreSQL store conversations
2. **Personnalisation** : Profils utilisateurs (ministre, ingénieur, public)
3. **Multilingue** : Wolof via fine-tuning Llama local
4. **Vision** : Analyse images drones (détection fissures)
5. **Alertes proactives** : "L'état de la route X s'est dégradé"
6. **Interface mobile** : App React Native
7. **API publique** : Endpoints REST pour intégrations tierces

## 5. **Checklist des tâches à réaliser :**

### ✅ Phase 1 - MVP (Semaines 1-3)

#### Semaine 1 - Backend
- [ ] Créer service `backend-chatbot/` dans docker-compose
- [ ] Implémenter WebSocket `/ws/chat`
- [ ] Intégrer Claude 3.5 Sonnet API
- [ ] Intégrer GPT-4o API
- [ ] Créer LangGraph agent avec state management
- [ ] Implémenter 5 tools :
  - [ ] `get_infrastructure_stats`
  - [ ] `get_infrastructure_state`
  - [ ] `predict_degradation`
  - [ ] `simulate_impact`
  - [ ] `get_project_status`
- [ ] Client API vers backend principal
- [ ] Tests unitaires tools
- [ ] Documentation API

#### Semaine 2 - Frontend + RAG
- [ ] Créer composant `ChatBot.jsx`
- [ ] Interface input message + historique
- [ ] WebSocket client connection
- [ ] Affichage réponses structurées
- [ ] Bouton vocal (UI seulement)
- [ ] Setup Pinecone index
- [ ] Indexer documents :
  - [ ] GUIDE_FORMULES_CALCUL.md
  - [ ] Normes techniques (3-5 PDFs)
  - [ ] FAQs procédures (créer document)
  - [ ] 20 fiches projets type
- [ ] Intégrer RAG dans LangGraph
- [ ] Tests 50 requêtes :
  - [ ] Créer dataset test_queries.json
  - [ ] Script évaluation automatique
  - [ ] Rapport qualité (précision, recall)

#### Semaine 3 - Vocal + Rapports
- [ ] Endpoint `/stt` (Speech-to-Text)
- [ ] Endpoint `/tts` (Text-to-Speech)
- [ ] Intégrer STT/TTS dans frontend
- [ ] Tests vocal navigateurs (Chrome, Firefox, Safari)
- [ ] Créer templates Jinja2 rapports :
  - [ ] Template rapport projet
  - [ ] Template rapport infrastructure
  - [ ] Template simulation impact
- [ ] Fonction génération PDF (WeasyPrint)
- [ ] Tool `generate_report`
- [ ] Tests génération 10 rapports
- [ ] Setup Prometheus + Grafana
- [ ] Dashboard monitoring métriques
- [ ] Documentation utilisateur (guide usage)
- [ ] Démo vidéo (5 min)

---

### ⏳ Phase 2 - Optimisation (Semaines 4-10)

#### Infrastructure
- [ ] Commander GPU RTX 4090
- [ ] Setup serveur Ubuntu 22.04
- [ ] Installer CUDA 12.1 + drivers
- [ ] Installer Docker + nvidia-container-toolkit
- [ ] Déployer vLLM
- [ ] Télécharger Llama 3.1 8B
- [ ] Benchmarks (latence, throughput, qualité)

#### Migration Hybride
- [ ] Implémenter router intelligent
- [ ] Migrer Pinecone → ChromaDB
- [ ] Tests A/B (local vs cloud sur 100 requêtes)
- [ ] Analyser breakdown coûts
- [ ] Optimiser routing selon feedback

#### Speech Local
- [ ] Déployer Faster-Whisper
- [ ] Fine-tuner Coqui TTS (voix FR)
- [ ] Intégrer dans pipeline
- [ ] Tests latence end-to-end

#### Monitoring & Optimisations
- [ ] Dashboard coûts temps réel
- [ ] Caching Redis top 100 requêtes
- [ ] Batch processing embeddings
- [ ] Load testing (1000 requêtes concurrentes)

---

### 🚀 Phase 3 - Enrichissements (Semaines 11+)

- [ ] Mémoire long-terme conversations
- [ ] Profils utilisateurs multi-rôles
- [ ] Support wolof (fine-tuning)
- [ ] Analyse images drones (Computer Vision)
- [ ] Système alertes proactives
- [ ] App mobile (React Native)
- [ ] API publique REST
- [ ] Documentation développeurs
- [ ] Programme bêta testeurs

---

### 📊 KPIs de suivi

| Métrique | Cible MVP | Actuel | Phase 2 |
|---|---|---|---|
| Taux compréhension | >85% | - | >90% |
| Temps réponse P95 | <3s | - | <1s |
| Disponibilité | >95% | - | >99% |
| Coût/conversation | <$0.05 | - | <$0.01 |
| Satisfaction user | >4/5 | - | >4.5/5 |
| Adoption (users actifs/mois) | >50 | - | >200 |

---

**Prochaines étapes immédiates :**
1. ✅ Validation budget stakeholders
2. ✅ Obtenir API keys (OpenAI, Anthropic, Pinecone)
3. ✅ Créer repo `backend-chatbot/`
4. ✅ Kick-off Semaine 1