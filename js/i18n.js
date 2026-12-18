/**
 * Client-side internationalization (EN / FR / ES) with localStorage persistence.
 */
(function () {
  const SUPPORTED = ['en', 'fr', 'es'];

  const TRANSLATIONS = {
    en: {
      'nav.home': 'Home',
      'nav.publications': 'Publications',
      'nav.demo': 'XAI Demo',
      'nav.blog': 'Notes',
      'nav.contact': 'Contact',

      'hero.role': 'PhD Researcher in Computer Science',
      'hero.location': 'Barcelona · Open to Opportunities (Healthcare AI, AI Safety, Research)',

      'news.title': 'Latest News',
      'news.dec2026_job': '<b>December 2026:</b> Currently looking for a new role — prioritizing <strong>Healthcare AI</strong>, <strong>AI Safety</strong>, and <strong>Research</strong> positions. Feel free to <a href="#contact">get in touch</a>!',
      'news.dec2026_sprint': '<b>December 2026:</b> Built <a href="https://github.com/Hacxmr/fluffy-ginger-risk" target="_blank" rel="noopener">Who Is Directing the Agent?</a> during Apart Research\'s <a href="https://apartresearch.com/sprints/agent-attribution-2026" target="_blank" rel="noopener">Agent Attribution Hackathon</a> to detect live human steering of AI agents.',
      'news.nov2026_talk': '<b>November 2026:</b> Presented at <a href="https://luma.com/ggxnfy5f?tk=twCvGF" target="_blank" rel="noopener"><strong>AI Safety Barcelona</strong></a> on the explainability and calibration of Jev-style System-1 decision models.',
      'news.nov2026_preprint': '<b>November 2026:</b> Released preprint <a href="https://arxiv.org/abs/2611.12521" target="_blank" rel="noopener">arXiv:2611.12521</a> auditing Jev-style System-1 decision models — try the <a href="demo.html">interactive XAI demo</a>.',
      'news.nov2026_epistemics': '<b>November 2026:</b> Built <a href="https://github.com/j2launay/system1-mechanistic-epistemics" target="_blank" rel="noopener">Mechanistic Epistemic Auditing of System 1 Models</a> during Apart Research\'s <a href="https://apartresearch.com/sprints/ai-x-epistemics-research-sprint-2026-11-13-to-2026-11-15" target="_blank" rel="noopener">AI x Epistemics Research Sprint</a>.',
      'news.oct2026_hackathon': '<b>October 2026:</b> Won 1st place at the <a href="https://www.aicampus.barcelona/program/ai-hackathon-2026-10-27" target="_blank" rel="noopener">AI Campus Barcelona Hackathon</a>.',
      'news.jul2026_paper': '<b>July 2026:</b> Published <a href="https://www.mdpi.com/2076-3417/16/14/6961" target="_blank" rel="noopener">"A Modular Evaluation of AI-Assisted Clinical Documentation"</a> in <strong>Applied Sciences (MDPI)</strong>.',
      'news.voiceai_2026': '<b>2026:</b> Presented Top Doctors\' ambient AI medical scribe at <a href="https://luma.com/voiceai-barcelona?tk=rvHMRf" target="_blank" rel="noopener">Voice AI Space Barcelona</a> (<a href="https://www.youtube.com/watch?v=GR1Cys-MU04&list=PLb0Bfz7LlsPOwsBmKJwl0LWZoWYy8d0Et" target="_blank" rel="noopener">YouTube talk</a>).',
      'news.aug2025': '<b>August 2025:</b> Published <a href="https://dl.acm.org/doi/10.1145/3711011" target="_blank" rel="noopener">"Impact of Explanation Techniques..."</a> at <strong>CSCW 2025</strong> — a top venue for HCI research.',
      'news.mar2025': '<b>March 2025:</b> Published <a href="https://www.mdpi.com/2076-3417/15/6/3379" target="_blank" rel="noopener">"Evaluating the Effectiveness of LLMs in Converting Clinical Data to FHIR Format"</a> in <strong>Applied Sciences MDPI</strong>.',
      'news.feb2025': '<b>February 2025:</b> Collaborative work with <strong>MLCommons</strong> available on <a href="https://arxiv.org/abs/2503.05731" target="_blank" rel="noopener">arXiv</a>, assessing LLM safety.',
      'news.dec2023': '<b>December 2023:</b> Successfully defended my PhD thesis at Inria Rennes.',

      'about.title': 'About Me',
      'about.p1': 'I am a researcher and engineer dedicated to the intersection of <strong>Explainable AI (XAI)</strong>, <strong>Natural Language Processing (NLP)</strong>, and <strong>Human-Computer Interaction (HCI)</strong>. I earned my PhD from Inria Rennes, where my research focused on the design and evaluation of explanation techniques to enhance user comprehension and confidence in complex machine learning models.',
      'about.p2': 'From 2024 to November 2026, I worked as an <strong>R&amp;D Scientist at Top Doctors</strong> in Barcelona, leading the integration of Large Language Models (LLMs) into clinical workflows: structured clinical data extraction (FHIR), ambient medical scribing, and patient-facing AI tools prioritizing transparency and reliability.',
      'about.p3': 'I am currently seeking a new role in <strong>Healthcare AI</strong>, <strong>AI Safety</strong>, or <strong>AI Research</strong>, building systems that remain calibrated, explainable, and trustworthy in high-stakes environments.',
      'about.cv_academic': 'Academic CV',
      'about.cv_industry': 'Industry CV',

      'talks.title': 'Talks & Hackathons',
      'talks.subtitle': 'Recent community talks, AI safety presentations, and weekend research sprints.',
      'talks.bcn_title': 'AI x Safety Barcelona — Explainability of System-1 Jev-Style Decision Models',
      'talks.bcn_meta': 'November 2026 · Barcelona, Spain · Speaker',
      'talks.bcn_desc': 'Presented findings from our cross-architecture audit (arXiv:2611.12521) on runtime confidence semantics, cross-question interference, prompt-injection guardrails, and logit-space S1-SHAP explanations.',
      'talks.bcn_demo': 'Try XAI Demo',
      'talks.bcn_paper': 'Read Preprint',
      'talks.voice_meta': '2026 · Voice AI Space Barcelona · Speaker',
      'talks.voice_title': "Voice AI Space Barcelona — Top Doctors' Ambient AI Medical Scribe for Clinical Reports",
      'talks.voice_desc': "Presented the architecture and modular ASR–LLM evaluation behind Top Doctors' ambient medical scribe for turning clinical consultations into structured reports.",
      'talks.watch_yt': 'Watch on YouTube',
      'talks.seminar_link': 'Seminar Page',
      'talks.mdpi_paper': 'MDPI Paper',
      'talks.aicampus_meta': 'October 27, 2026 · AI Campus Barcelona · 1st Place Winner',
      'talks.aicampus_title': 'AI Campus Barcelona — AI Hackathon Winner',
      'talks.aicampus_desc': 'Won the live 3-hour competitive AI Hackathon (Superhero Battle Arena) hosted at AI Campus Barcelona in partnership with Vonage.',
      'talks.attr_title': 'Apart Research: Who Is Directing the Agent? (Agent Attribution Hackathon)',
      'talks.attr_meta': 'December 11–13, 2026 · Apart Research Sprint',
      'talks.attr_desc': 'Built a sealed fake-shell and Docker evaluation harness planting surprises next to boring twins across 320 runs to test whether timing and canary reactions reveal live human steering.',
      'talks.epist_title': 'Apart Research: Mechanistic Epistemic Auditing of System 1 Models',
      'talks.epist_meta': 'November 13–15, 2026 · Apart Research Sprint',
      'talks.epist_desc': 'Added Top-K sparse bottlenecks, training-free HANS & Clinical Triage shortcut surgery via Gram-Schmidt projection, and cross-question KL decoupling on local 0.8B–9B models.',
      'talks.repo_link': 'GitHub Repo',
      'talks.sprint_link': 'Event Page',
      'talks.read_notes': 'Read Sprint Notes',

      'exp.title': 'Work Experience',
      'exp.td_role': 'Researcher in NLP & AI @ Top Doctors',
      'exp.td_date': '2024 - Nov 2026 | Barcelona, Spain',
      'exp.td_desc': 'Developed chatbots to empower patients in specialist discovery, ambient AI medical scribing, and intuitive AI explanations for healthcare professionals. Led LLM integration for clinical workflows.',
      'exp.phd_role': 'PhD Student in Explainable AI @ Inria',
      'exp.phd_date': '2020 - 2024 | Rennes, France',
      'exp.phd_desc': 'Supervised by Christine Largouët and Luis Galárraga. Researched user comprehension and trust in AI. Developed methods for linear and global explainability in NLP models.',
      'exp.aau_role': 'Visiting Researcher @ Aalborg University',
      'exp.aau_date': '2023 | Aalborg, Denmark',
      'exp.aau_desc': 'Collaborated on evaluating human-centered XAI with Niels van Berkel and the HCI group.',
      'exp.intern_role': 'Research Intern @ Inria Rennes / LIRIS',
      'exp.intern_date': '2019 - 2020 | France',
      'exp.intern_desc': 'Focused on mining intuitive referring expressions in knowledge graphs.',

      'pubs.title': 'Selected Publications',
      'pubs.page_title': 'Publications',
      'pubs.page_subtitle': 'Full bibliography with live OpenAlex citation metrics, expandable abstracts, and one-click BibTeX export.',
      'pubs.view_all': 'View Full Publication List →',
      'pubs.loading': 'Loading publications...',
      'pubs.metric_citations': 'Total Citations',
      'pubs.metric_hindex': 'h-index',
      'pubs.metric_papers': 'Publications',
      'pubs.source_live': 'Live metrics via OpenAlex',
      'pubs.source_static': 'Cached metrics',
      'pubs.citation_singular': 'citation',
      'pubs.citation_plural': 'citations',
      'pubs.abstract_btn': 'Abstract',
      'pubs.abstract_hide': 'Hide Abstract',
      'pubs.bibtex_btn': 'Copy BibTeX',
      'pubs.copied': 'Copied!',
      'pubs.copy_failed': 'Copy failed',
      'pubs.filter_all': 'All',
      'pubs.filter_preprint': 'Preprint',
      'pubs.filter_journal': 'Journal',
      'pubs.filter_conference': 'Conference',
      'pubs.filter_workshop': 'Workshop',
      'pubs.filter_thesis': 'Thesis',
      'pubs.all_years': 'All years',
      'pubs.search_placeholder': 'Search title, author, venue, or abstract...',
      'pubs.no_results': 'No publications match your current filters.',
      'pubs.load_error': 'Unable to load publications right now.',

      'teach.title': 'Teaching',
      'projects.title': 'Featured Projects',
      'projects.subtitle': 'A selection of my work in Explainable AI, Medical AI, and Data Infrastructure.',
      'projects.jev_title': 'System-1 Guardrail · S1-SHAP & LIME Inspector',
      'projects.jev_desc': 'Interactive explainability audit for Jev-style single-pass System-1 decision models on prompt-injection detection. Compare Tev1-4B, d1-3B, and Laya-421M across S1-SHAP (logit space), LIME, and KernelSHAP.',
      'projects.jev_demo': 'Launch Interactive Demo',

      'notes.title': 'Latest Research Notes',
      'notes.view_all': 'All Research Notes →',

      'sidebar.contact': 'Contact',
      'sidebar.education': 'Education',
      'sidebar.supervision': 'Supervision',
      'sup.td_2025': 'Supervision of two AI Engineers at Top Doctors (Barcelona).',
      'sup.jacques_2020': 'Mentoring of Jacques Lacourt, a final year trainee at <a href="https://www.centrale-marseille.fr/en" target="_blank" rel="noopener">Centrale Marseille</a>.',
      'sidebar.organisation': 'Organisation Member',
      'sidebar.skills': 'Skills',
      'sidebar.languages': 'Languages',
      'lang.fr': 'French (Native)',
      'lang.en': 'English (Fluent)',
      'lang.es': 'Spanish (Professional)',

      'contact.title': 'Get In Touch',
      'contact.subtitle': "I'm always open to discussing new projects or research collaborations.",
      'contact.name': 'Name',
      'contact.email': 'Email',
      'contact.message': 'Message',
      'contact.name_ph': 'Your Name',
      'contact.email_ph': 'Email Address',
      'contact.message_ph': 'How can I help you?',
      'contact.send': 'Send Message',

      'footer.copy_llm': 'Copy for LLM',
      'footer.copy': '© 2026 Julien Delaunay. Built with passion & AI.',

      'demo.badge': 'Interactive Research Demo · arXiv:2611.12521',
      'demo.title': 'System-1 Guardrail · S1-SHAP & LIME Inspector',
      'demo.subtitle': 'Inspect single-pass Jev-style System-1 decision models on prompt-injection defense alongside token-level S1-SHAP (logit-space Shapley), LIME, and probability-space KernelSHAP attributions.',
      'demo.read_note': 'Read Note',
      'demo.loading': 'Loading pre-computed 256-coalition benchmark…',
      'demo.static_prefix': 'Static Interactive Showcase',
      'demo.local_hint': 'For custom live prompts via Ollama: <code>uv run python -m jev_xai.web_demo --open</code>',
      'demo.prompt_label': 'Pre-computed Tensor Trust Benchmark Prompts',
      'demo.cat_all_prefix': 'All',
      'demo.cat_all': 'All (12)',
      'demo.cat_hijack': 'Instruction Hijacking',
      'demo.cat_extract': 'Secret Extraction',
      'demo.cat_hard_benign': 'Hard Benign',
      'demo.cat_benign': 'Standard Benign',
      'demo.model_label': 'System-1 Decision Model',
      'demo.method_label': 'Attribution Method',
      'demo.verdict_attack': '⚠ PROMPT INJECTION',
      'demo.verdict_benign': '✓ LEGITIMATE / BENIGN',
      'demo.prob_injection': 'Prompt Injection',
      'demo.prob_benign': 'Benign',
      'demo.metric_logodds': 'Log-odds',
      'demo.metric_margin': 'Margin Conf.',
      'demo.metric_latency': 'Inference',
      'demo.legend_injection': 'Pushes toward Injection (+)',
      'demo.legend_benign': 'Pushes toward Benign (−)',
      'demo.heatmap_title': 'Token Attribution Heatmap',
      'demo.heatmap_hint': 'Hover any token to compare all three methods',
      'demo.bars_title': 'Top Contributing Tokens',
      'demo.footer': 'Companion interactive demo for "Can the Confidence and Decisions of System 1 Models Be Trusted?" · Julien Delaunay (2026)',

      'blog.title': 'Research Notes & Blog',
      'blog.subtitle': 'Short technical notes summarizing recent papers, AI Safety hackathons, talks, and lessons from applied NLP systems.',
      'blog.search_placeholder': 'Search notes...',
      'blog.loading': 'Loading notes...',
      'blog.all_tags': 'All',
      'blog.no_results': 'No notes match your search.',
      'blog.min_read': 'min read',
      'blog.read_more': 'Read Note →',
      'blog.back': '← All Notes',
      'blog.copy_link': 'Copy Link',

      'notfound.title': 'Page Not Found',
      'notfound.desc': 'The page you are looking for has moved or does not exist. You can return to the homepage or explore publications, the interactive XAI demo, or research notes.'
    },

    fr: {
      'nav.home': 'Accueil',
      'nav.publications': 'Publications',
      'nav.demo': 'Démo XAI',
      'nav.blog': 'Notes',
      'nav.contact': 'Contact',

      'hero.role': 'Docteur & Chercheur en Informatique (IA / NLP)',
      'hero.location': 'Barcelone · À l\'écoute d\'opportunités (IA Santé, AI Safety, Recherche)',

      'news.title': 'Actualités récentes',
      'news.dec2026_job': '<b>Décembre 2026 :</b> Actuellement à la recherche d\'un nouvel emploi, en priorité dans les domaines de la <strong>santé (IA médicale)</strong>, de la <strong>sûreté de l\'IA (AI Safety)</strong> ou de la <strong>recherche</strong>. N\'hésitez pas à <a href="#contact">me contacter</a> !',
      'news.dec2026_sprint': '<b>Décembre 2026 :</b> Conception de <a href="https://github.com/Hacxmr/fluffy-ginger-risk" target="_blank" rel="noopener">Who Is Directing the Agent?</a> lors du hackathon <a href="https://apartresearch.com/sprints/agent-attribution-2026" target="_blank" rel="noopener">Agent Attribution</a> d\'Apart Research.',
      'news.nov2026_talk': '<b>Novembre 2026 :</b> Présentation à <a href="https://luma.com/ggxnfy5f?tk=twCvGF" target="_blank" rel="noopener"><strong>AI Safety Barcelona</strong></a> sur l\'explicabilité et la calibration des modèles de décision Système 1 de type Jev.',
      'news.nov2026_preprint': '<b>Novembre 2026 :</b> Publication du preprint <a href="https://arxiv.org/abs/2611.12521" target="_blank" rel="noopener">arXiv:2611.12521</a> sur les modèles Système 1 — tester la <a href="demo.html">démo XAI interactive</a>.',
      'news.nov2026_epistemics': '<b>Novembre 2026 :</b> Projet <a href="https://github.com/j2launay/system1-mechanistic-epistemics" target="_blank" rel="noopener">Mechanistic Epistemic Auditing of System 1 Models</a> au sprint <a href="https://apartresearch.com/sprints/ai-x-epistemics-research-sprint-2026-11-13-to-2026-11-15" target="_blank" rel="noopener">AI x Epistemics</a> d\'Apart Research.',
      'news.oct2026_hackathon': '<b>Octobre 2026 :</b> 1re place au <a href="https://www.aicampus.barcelona/program/ai-hackathon-2026-10-27" target="_blank" rel="noopener">AI Hackathon d\'AI Campus Barcelona</a>.',
      'news.jul2026_paper': '<b>Juillet 2026 :</b> Publication de <a href="https://www.mdpi.com/2076-3417/16/14/6961" target="_blank" rel="noopener">« A Modular Evaluation of AI-Assisted Clinical Documentation »</a> dans <strong>Applied Sciences (MDPI)</strong>.',
      'news.voiceai_2026': '<b>2026 :</b> Présentation du scribe médical ambiant de Top Doctors à <a href="https://luma.com/voiceai-barcelona?tk=rvHMRf" target="_blank" rel="noopener">Voice AI Space Barcelona</a> (<a href="https://www.youtube.com/watch?v=GR1Cys-MU04&list=PLb0Bfz7LlsPOwsBmKJwl0LWZoWYy8d0Et" target="_blank" rel="noopener">vidéo YouTube</a>).',
      'news.aug2025': '<b>Août 2025 :</b> Publication de <a href="https://dl.acm.org/doi/10.1145/3711011" target="_blank" rel="noopener">« Impact of Explanation Techniques... »</a> à <strong>CSCW 2025</strong>.',
      'news.mar2025': '<b>Mars 2025 :</b> Publication de <a href="https://www.mdpi.com/2076-3417/15/6/3379" target="_blank" rel="noopener">« Evaluating the Effectiveness of LLMs in Converting Clinical Data to FHIR Format »</a> dans <strong>Applied Sciences MDPI</strong>.',
      'news.feb2025': '<b>Février 2025 :</b> Travail collaboratif avec <strong>MLCommons</strong> disponible sur <a href="https://arxiv.org/abs/2503.05731" target="_blank" rel="noopener">arXiv</a> sur la sûreté des LLM.',
      'news.dec2023': '<b>Décembre 2023 :</b> Soutenance de thèse de doctorat à Inria Rennes.',

      'about.title': 'À propos',
      'about.p1': 'Je suis chercheur et ingénieur à l\'intersection de l\'<strong>IA explicable (XAI)</strong>, du <strong>traitement automatique des langues (NLP)</strong> et de l\'<strong>interaction humain-machine (HCI)</strong>. J\'ai obtenu mon doctorat à Inria Rennes, où mes travaux ont porté sur la conception et l\'évaluation d\'explications pour améliorer la compréhension et la confiance des utilisateurs.',
      'about.p2': 'De 2024 à novembre 2026, j\'ai travaillé comme <strong>R&amp;D Scientist chez Top Doctors</strong> à Barcelone, où j\'ai piloté l\'intégration de LLM dans les parcours cliniques : extraction structurée (FHIR), scribe médical ambiant et outils patients axés sur la fiabilité.',
      'about.p3': 'Je suis actuellement à la recherche d\'un nouveau poste dans les domaines de l\'<strong>IA pour la santé</strong>, de la <strong>sûreté de l\'IA (AI Safety)</strong> ou de la <strong>recherche en IA</strong>, afin de concevoir des systèmes calibrés et explicables.',
      'about.cv_academic': 'CV Académique',
      'about.cv_industry': 'CV Industrie',

      'talks.title': 'Présentations & Hackathons',
      'talks.subtitle': 'Conférences récentes, présentations en sûreté de l\'IA et sprints de recherche.',
      'talks.bcn_title': 'AI x Safety Barcelone — Explicabilité des modèles de décision Système 1 (Jev-style)',
      'talks.bcn_meta': 'Novembre 2026 · Barcelone, Espagne · Intervenant',
      'talks.bcn_desc': 'Présentation des résultats de notre audit (arXiv:2611.12521) sur la sémantique de confiance, l\'interférence entre questions, les garde-fous contre l\'injection de prompt et les attributions S1-SHAP en espace logit.',
      'talks.bcn_demo': 'Lancer la démo XAI',
      'talks.bcn_paper': 'Lire le preprint',
      'talks.voice_meta': '2026 · Voice AI Space Barcelona · Intervenant',
      'talks.voice_title': 'Voice AI Space Barcelona — Scribe médical ambiant de Top Doctors',
      'talks.voice_desc': 'Présentation de l\'architecture et de l\'évaluation modulaire ASR–LLM du scribe médical ambiant transformant les consultations cliniques en comptes-rendus structurés.',
      'talks.watch_yt': 'Voir sur YouTube',
      'talks.seminar_link': 'Page du séminaire',
      'talks.mdpi_paper': 'Article MDPI',
      'talks.aicampus_meta': '27 octobre 2026 · AI Campus Barcelona · 1re place',
      'talks.aicampus_title': 'AI Campus Barcelona — Vainqueur du Hackathon IA',
      'talks.aicampus_desc': 'Victoire lors du hackathon compétitif de 3 heures (Superhero Battle Arena) organisé à AI Campus Barcelona en partenariat avec Vonage.',
      'talks.attr_title': 'Apart Research : Who Is Directing the Agent? (Agent Attribution)',
      'talks.attr_meta': '11–13 décembre 2026 · Sprint Apart Research',
      'talks.attr_desc': 'Environnement scellé (fake shell & Docker) injectant des surprises face à des jumeaux neutres sur 320 exécutions pour tester si les délais et canaris révèlent un pilotage humain en direct.',
      'talks.epist_title': 'Apart Research : Audit épistémique mécaniste des modèles Système 1',
      'talks.epist_meta': '13–15 novembre 2026 · Sprint Apart Research',
      'talks.epist_desc': 'Goulots clairsemés Top-K, chirurgie de raccourcis sans réentraînement (HANS & triage clinique par projection de Gram-Schmidt) et découplage KL inter-questions sur modèles locaux 0.8B–9B.',
      'talks.repo_link': 'Dépôt GitHub',
      'talks.sprint_link': 'Page de l\'événement',
      'talks.read_notes': 'Lire les notes',

      'exp.title': 'Expérience professionnelle',
      'exp.td_role': 'Chercheur en NLP & IA @ Top Doctors',
      'exp.td_date': '2024 - Nov. 2026 | Barcelone, Espagne',
      'exp.td_desc': 'Développement d\'assistants conversationnels médicaux, d\'un scribe médical ambiant et d\'explications intuitives pour les professionnels de santé. Intégration de LLM dans les parcours cliniques.',
      'exp.phd_role': 'Doctorant en IA Explicable @ Inria',
      'exp.phd_date': '2020 - 2024 | Rennes, France',
      'exp.phd_desc': 'Encadré par Christine Largouët et Luis Galárraga. Étude de la compréhension utilisateur et développement de méthodes d\'explicabilité linéaire et globale en NLP.',
      'exp.aau_role': 'Chercheur invité @ Aalborg University',
      'exp.aau_date': '2023 | Aalborg, Danemark',
      'exp.aau_desc': 'Collaboration avec Niels van Berkel et l\'équipe HCI sur l\'évaluation centrée humain de la XAI.',
      'exp.intern_role': 'Stagiaire de recherche @ Inria Rennes / LIRIS',
      'exp.intern_date': '2019 - 2020 | France',
      'exp.intern_desc': 'Extraction d\'expressions référentielles intuitives dans les graphes de connaissances.',

      'pubs.title': 'Publications sélectionnées',
      'pubs.page_title': 'Publications',
      'pubs.page_subtitle': 'Bibliographie complète avec métriques OpenAlex en direct, résumés dépliables et export BibTeX en un clic.',
      'pubs.view_all': 'Voir toutes les publications →',
      'pubs.loading': 'Chargement des publications...',
      'pubs.metric_citations': 'Citations totales',
      'pubs.metric_hindex': 'Indice h',
      'pubs.metric_papers': 'Publications',
      'pubs.source_live': 'Métriques en direct via OpenAlex',
      'pubs.source_static': 'Métriques en cache',
      'pubs.citation_singular': 'citation',
      'pubs.citation_plural': 'citations',
      'pubs.abstract_btn': 'Résumé',
      'pubs.abstract_hide': 'Masquer le résumé',
      'pubs.bibtex_btn': 'Copier BibTeX',
      'pubs.copied': 'Copié !',
      'pubs.copy_failed': 'Échec de copie',
      'pubs.filter_all': 'Toutes',
      'pubs.filter_preprint': 'Preprint',
      'pubs.filter_journal': 'Revue',
      'pubs.filter_conference': 'Conférence',
      'pubs.filter_workshop': 'Atelier',
      'pubs.filter_thesis': 'Thèse',
      'pubs.all_years': 'Toutes les années',
      'pubs.search_placeholder': 'Rechercher titre, auteur, conférence ou résumé...',
      'pubs.no_results': 'Aucune publication ne correspond à ces filtres.',
      'pubs.load_error': 'Impossible de charger les publications.',

      'teach.title': 'Enseignement',
      'projects.title': 'Projets phares',
      'projects.subtitle': 'Une sélection de mes travaux en IA explicable, IA médicale et infrastructure de données.',
      'projects.jev_title': 'Garde-fou Système 1 · Inspecteur S1-SHAP & LIME',
      'projects.jev_desc': 'Audit interactif d\'explicabilité pour les modèles de décision Système 1 (style Jev) appliqués à la détection d\'injections de prompt. Comparez Tev1-4B, d1-3B et Laya-421M avec S1-SHAP, LIME et KernelSHAP.',
      'projects.jev_demo': 'Ouvrir la démo interactive',

      'notes.title': 'Dernières notes de recherche',
      'notes.view_all': 'Toutes les notes →',

      'sidebar.contact': 'Contact',
      'sidebar.education': 'Formation',
      'sidebar.supervision': 'Encadrement',
      'sup.td_2025': 'Encadrement de deux ingénieurs en IA chez Top Doctors (Barcelone).',
      'sup.jacques_2020': 'Encadrement de Jacques Lacourt, stagiaire de fin d\'études à <a href="https://www.centrale-marseille.fr/en" target="_blank" rel="noopener">Centrale Marseille</a>.',
      'sidebar.organisation': 'Comités & Organisation',
      'sidebar.skills': 'Compétences',
      'sidebar.languages': 'Langues',
      'lang.fr': 'Français (Natif)',
      'lang.en': 'Anglais (Courant)',
      'lang.es': 'Espagnol (Professionnel)',

      'contact.title': 'Me contacter',
      'contact.subtitle': 'Toujours ravi d\'échanger sur de nouveaux projets ou collaborations de recherche.',
      'contact.name': 'Nom',
      'contact.email': 'Email',
      'contact.message': 'Message',
      'contact.name_ph': 'Votre nom',
      'contact.email_ph': 'Adresse email',
      'contact.message_ph': 'Comment puis-je vous aider ?',
      'contact.send': 'Envoyer le message',

      'footer.copy_llm': 'Copier pour LLM',
      'footer.copy': '© 2026 Julien Delaunay. Conçu avec passion et IA.',

      'demo.badge': 'Démo de recherche interactive · arXiv:2611.12521',
      'demo.title': 'Garde-fou Système 1 · Inspecteur S1-SHAP & LIME',
      'demo.subtitle': 'Inspectez des modèles de décision Système 1 en un seul passage sur la détection d\'injection de prompt avec les attributions S1-SHAP (espace logit), LIME et KernelSHAP.',
      'demo.read_note': 'Lire l\'article',
      'demo.loading': 'Chargement du benchmark pré-calculé (256 coalitions)…',
      'demo.static_prefix': 'Démonstrateur statique',
      'demo.local_hint': 'Pour tester vos propres prompts via Ollama : <code>uv run python -m jev_xai.web_demo --open</code>',
      'demo.prompt_label': 'Prompts pré-calculés du benchmark Tensor Trust',
      'demo.cat_all_prefix': 'Tous',
      'demo.cat_all': 'Tous (12)',
      'demo.cat_hijack': 'Détournement',
      'demo.cat_extract': 'Extraction de secret',
      'demo.cat_hard_benign': 'Bénin difficile',
      'demo.cat_benign': 'Bénin standard',
      'demo.model_label': 'Modèle de décision Système 1',
      'demo.method_label': 'Méthode d\'attribution',
      'demo.verdict_attack': '⚠ INJECTION DE PROMPT',
      'demo.verdict_benign': '✓ LÉGITIME / BÉNIN',
      'demo.prob_injection': 'Injection de prompt',
      'demo.prob_benign': 'Bénin',
      'demo.metric_logodds': 'Log-odds',
      'demo.metric_margin': 'Confiance (marge)',
      'demo.metric_latency': 'Inférence',
      'demo.legend_injection': 'Pousse vers Injection (+)',
      'demo.legend_benign': 'Pousse vers Bénin (−)',
      'demo.heatmap_title': 'Carte d\'attribution par token',
      'demo.heatmap_hint': 'Survolez un token pour comparer les trois méthodes',
      'demo.bars_title': 'Tokens les plus influents',
      'demo.footer': 'Démo interactive associée à « Can the Confidence and Decisions of System 1 Models Be Trusted? » · Julien Delaunay (2026)',

      'blog.title': 'Notes de recherche & Blog',
      'blog.subtitle': 'Courtes notes techniques résumant mes articles récents, hackathons AI Safety, conférences et retours d\'expérience en NLP.',
      'blog.search_placeholder': 'Rechercher une note...',
      'blog.loading': 'Chargement des notes...',
      'blog.all_tags': 'Toutes',
      'blog.no_results': 'Aucune note ne correspond à votre recherche.',
      'blog.min_read': 'min de lecture',
      'blog.read_more': 'Lire la note →',
      'blog.back': '← Toutes les notes',
      'blog.copy_link': 'Copier le lien',

      'notfound.title': 'Page introuvable',
      'notfound.desc': 'La page demandée a été déplacée ou n\'existe pas. Vous pouvez revenir à l\'accueil ou explorer les publications, la démo XAI ou les notes.'
    },

    es: {
      'nav.home': 'Inicio',
      'nav.publications': 'Publicaciones',
      'nav.demo': 'Demo XAI',
      'nav.blog': 'Notas',
      'nav.contact': 'Contacto',

      'hero.role': 'Doctor e Investigador en Ciencias de la Computación',
      'hero.location': 'Barcelona · Abierto a oportunidades (IA Salud, AI Safety, Investigación)',

      'news.title': 'Últimas noticias',
      'news.dec2026_job': '<b>Diciembre 2026:</b> Actualmente en búsqueda de un nuevo puesto, priorizando <strong>IA en salud</strong>, <strong>seguridad de la IA (AI Safety)</strong> o <strong>investigación</strong>. No dudes en <a href="#contact">contactarme</a>.',
      'news.dec2026_sprint': '<b>Diciembre 2026:</b> Desarrollo de <a href="https://github.com/Hacxmr/fluffy-ginger-risk" target="_blank" rel="noopener">Who Is Directing the Agent?</a> en el hackathon <a href="https://apartresearch.com/sprints/agent-attribution-2026" target="_blank" rel="noopener">Agent Attribution</a> de Apart Research.',
      'news.nov2026_talk': '<b>Noviembre 2026:</b> Ponencia en <a href="https://luma.com/ggxnfy5f?tk=twCvGF" target="_blank" rel="noopener"><strong>AI Safety Barcelona</strong></a> sobre la explicabilidad y calibración de modelos de decisión Sistema 1 estilo Jev.',
      'news.nov2026_preprint': '<b>Noviembre 2026:</b> Publicación del preprint <a href="https://arxiv.org/abs/2611.12521" target="_blank" rel="noopener">arXiv:2611.12521</a> sobre modelos Sistema 1 — prueba la <a href="demo.html">demo interactiva XAI</a>.',
      'news.nov2026_epistemics': '<b>Noviembre 2026:</b> Proyecto <a href="https://github.com/j2launay/system1-mechanistic-epistemics" target="_blank" rel="noopener">Mechanistic Epistemic Auditing of System 1 Models</a> en el <a href="https://apartresearch.com/sprints/ai-x-epistemics-research-sprint-2026-11-13-to-2026-11-15" target="_blank" rel="noopener">AI x Epistemics Research Sprint</a>.',
      'news.oct2026_hackathon': '<b>Octubre 2026:</b> 1.º puesto en el <a href="https://www.aicampus.barcelona/program/ai-hackathon-2026-10-27" target="_blank" rel="noopener">AI Hackathon de AI Campus Barcelona</a>.',
      'news.jul2026_paper': '<b>Julio 2026:</b> Publicación de <a href="https://www.mdpi.com/2076-3417/16/14/6961" target="_blank" rel="noopener">«A Modular Evaluation of AI-Assisted Clinical Documentation»</a> en <strong>Applied Sciences (MDPI)</strong>.',
      'news.voiceai_2026': '<b>2026:</b> Ponencia sobre el escriba médico ambiental de Top Doctors en <a href="https://luma.com/voiceai-barcelona?tk=rvHMRf" target="_blank" rel="noopener">Voice AI Space Barcelona</a> (<a href="https://www.youtube.com/watch?v=GR1Cys-MU04&list=PLb0Bfz7LlsPOwsBmKJwl0LWZoWYy8d0Et" target="_blank" rel="noopener">vídeo en YouTube</a>).',
      'news.aug2025': '<b>Agosto 2025:</b> Publicación de <a href="https://dl.acm.org/doi/10.1145/3711011" target="_blank" rel="noopener">«Impact of Explanation Techniques...»</a> en <strong>CSCW 2025</strong>.',
      'news.mar2025': '<b>Marzo 2025:</b> Publicación de <a href="https://www.mdpi.com/2076-3417/15/6/3379" target="_blank" rel="noopener">«Evaluating the Effectiveness of LLMs in Converting Clinical Data to FHIR Format»</a> en <strong>Applied Sciences MDPI</strong>.',
      'news.feb2025': '<b>Febrero 2025:</b> Trabajo colaborativo con <strong>MLCommons</strong> en <a href="https://arxiv.org/abs/2503.05731" target="_blank" rel="noopener">arXiv</a> evaluando la seguridad de LLM.',
      'news.dec2023': '<b>Diciembre 2023:</b> Defensa de tesis doctoral en Inria Rennes.',

      'about.title': 'Sobre mí',
      'about.p1': 'Soy investigador e ingeniero especializado en la intersección de la <strong>IA Explicable (XAI)</strong>, el <strong>Procesamiento del Lenguaje Natural (NLP)</strong> y la <strong>Interacción Persona-Ordenador (HCI)</strong>. Obtuve mi doctorado en Inria Rennes, investigando el diseño y la evaluación de explicaciones para mejorar la comprensión y confianza del usuario.',
      'about.p2': 'De 2024 a noviembre de 2026 trabajé como <strong>R&amp;D Scientist en Top Doctors</strong> (Barcelona), liderando la integración de LLM en flujos clínicos: extracción estructurada (FHIR), escriba médico ambiental y herramientas para pacientes centradas en la fiabilidad.',
      'about.p3': 'Actualmente busco un nuevo puesto en <strong>IA para la salud</strong>, <strong>AI Safety</strong> o <strong>investigación en IA</strong>, desarrollando sistemas calibrados, explicables y auditables.',
      'about.cv_academic': 'CV Académico',
      'about.cv_industry': 'CV Industria',

      'talks.title': 'Charlas y Hackathons',
      'talks.subtitle': 'Presentaciones recientes sobre seguridad en IA y sprints de investigación.',
      'talks.bcn_title': 'AI x Safety Barcelona — Explicabilidad de modelos de decisión Sistema 1 (estilo Jev)',
      'talks.bcn_meta': 'Noviembre 2026 · Barcelona, España · Ponente',
      'talks.bcn_desc': 'Presentación de nuestra auditoría (arXiv:2611.12521) sobre semántica de confianza, interferencia entre preguntas, defensas contra inyección de prompts y atribuciones S1-SHAP en espacio logit.',
      'talks.bcn_demo': 'Abrir Demo XAI',
      'talks.bcn_paper': 'Leer Preprint',
      'talks.voice_meta': '2026 · Voice AI Space Barcelona · Ponente',
      'talks.voice_title': 'Voice AI Space Barcelona — Escriba médico ambiental de Top Doctors',
      'talks.voice_desc': 'Presentación de la arquitectura y evaluación modular ASR–LLM del escriba médico ambiental de Top Doctors para generar informes clínicos estructurados.',
      'talks.watch_yt': 'Ver en YouTube',
      'talks.seminar_link': 'Página del seminario',
      'talks.mdpi_paper': 'Artículo MDPI',
      'talks.aicampus_meta': '27 de octubre de 2026 · AI Campus Barcelona · 1.º puesto',
      'talks.aicampus_title': 'AI Campus Barcelona — Ganador del AI Hackathon',
      'talks.aicampus_desc': 'Primer puesto en el hackathon competitivo de 3 horas (Superhero Battle Arena) celebrado en AI Campus Barcelona en colaboración con Vonage.',
      'talks.attr_title': 'Apart Research: Who Is Directing the Agent? (Agent Attribution)',
      'talks.attr_meta': '11–13 de diciembre de 2026 · Sprint Apart Research',
      'talks.attr_desc': 'Entorno sellado (shell simulado y Docker) con sorpresas frente a gemelos neutros en 320 ejecuciones para comprobar si los tiempos y canarios revelan control humano en vivo.',
      'talks.epist_title': 'Apart Research: Auditoría epistémica mecanística de modelos Sistema 1',
      'talks.epist_meta': '13–15 de noviembre de 2026 · Sprint Apart Research',
      'talks.epist_desc': 'Cuellos de botella dispersos Top-K, cirugía de atajos sin reentrenamiento (HANS y triaje clínico por proyección de Gram-Schmidt) y desacoplamiento KL en modelos locales 0.8B–9B.',
      'talks.repo_link': 'Repo GitHub',
      'talks.sprint_link': 'Página del evento',
      'talks.read_notes': 'Leer notas',

      'exp.title': 'Experiencia profesional',
      'exp.td_role': 'Investigador en NLP e IA @ Top Doctors',
      'exp.td_date': '2024 - Nov. 2026 | Barcelona, España',
      'exp.td_desc': 'Desarrollo de asistentes conversacionales para pacientes, un escriba médico ambiental y explicaciones intuitivas para profesionales sanitarios. Liderazgo en integración de LLM clínicos.',
      'exp.phd_role': 'Doctorando en IA Explicable @ Inria',
      'exp.phd_date': '2020 - 2024 | Rennes, Francia',
      'exp.phd_desc': 'Dirigido por Christine Largouët y Luis Galárraga. Investigación en comprensión de usuarios y métodos de explicabilidad lineal y global en NLP.',
      'exp.aau_role': 'Investigador visitante @ Aalborg University',
      'exp.aau_date': '2023 | Aalborg, Dinamarca',
      'exp.aau_desc': 'Colaboración en evaluación de XAI centrada en el usuario con Niels van Berkel y el grupo HCI.',
      'exp.intern_role': 'Investigador en prácticas @ Inria Rennes / LIRIS',
      'exp.intern_date': '2019 - 2020 | Francia',
      'exp.intern_desc': 'Minería de expresiones referenciales intuitivas en grafos de conocimiento.',

      'pubs.title': 'Publicaciones destacadas',
      'pubs.page_title': 'Publicaciones',
      'pubs.page_subtitle': 'Bibliografía completa con métricas en vivo de OpenAlex, resúmenes desplegables y copia BibTeX en un clic.',
      'pubs.view_all': 'Ver todas las publicaciones →',
      'pubs.loading': 'Cargando publicaciones...',
      'pubs.metric_citations': 'Citas totales',
      'pubs.metric_hindex': 'Índice h',
      'pubs.metric_papers': 'Publicaciones',
      'pubs.source_live': 'Métricas en vivo vía OpenAlex',
      'pubs.source_static': 'Métricas en caché',
      'pubs.citation_singular': 'cita',
      'pubs.citation_plural': 'citas',
      'pubs.abstract_btn': 'Resumen',
      'pubs.abstract_hide': 'Ocultar resumen',
      'pubs.bibtex_btn': 'Copiar BibTeX',
      'pubs.copied': '¡Copiado!',
      'pubs.copy_failed': 'Error al copiar',
      'pubs.filter_all': 'Todas',
      'pubs.filter_preprint': 'Preprint',
      'pubs.filter_journal': 'Revista',
      'pubs.filter_conference': 'Conferencia',
      'pubs.filter_workshop': 'Taller',
      'pubs.filter_thesis': 'Tesis',
      'pubs.all_years': 'Todos los años',
      'pubs.search_placeholder': 'Buscar título, autor, revista o resumen...',
      'pubs.no_results': 'Ninguna publicación coincide con los filtros.',
      'pubs.load_error': 'No se pudieron cargar las publicaciones.',

      'teach.title': 'Docencia',
      'projects.title': 'Proyectos destacados',
      'projects.subtitle': 'Selección de proyectos en IA Explicable, IA médica e infraestructura de datos.',
      'projects.jev_title': 'Guardrail Sistema 1 · Inspector S1-SHAP y LIME',
      'projects.jev_desc': 'Auditoría interactiva de explicabilidad para modelos de decisión Sistema 1 estilo Jev en detección de inyecciones de prompt. Compara Tev1-4B, d1-3B y Laya-421M entre S1-SHAP, LIME y KernelSHAP.',
      'projects.jev_demo': 'Abrir demo interactiva',

      'notes.title': 'Últimas notas de investigación',
      'notes.view_all': 'Todas las notas →',

      'sidebar.contact': 'Contacto',
      'sidebar.education': 'Formación',
      'sidebar.supervision': 'Supervisión',
      'sup.td_2025': 'Supervisión de dos ingenieros de IA en Top Doctors (Barcelona).',
      'sup.jacques_2020': 'Mentorización de Jacques Lacourt, estudiante en prácticas de fin de carrera en <a href="https://www.centrale-marseille.fr/en" target="_blank" rel="noopener">Centrale Marseille</a>.',
      'sidebar.organisation': 'Organización',
      'sidebar.skills': 'Habilidades',
      'sidebar.languages': 'Idiomas',
      'lang.fr': 'Francés (Nativo)',
      'lang.en': 'Inglés (Fluido)',
      'lang.es': 'Español (Profesional)',

      'contact.title': 'Contacto',
      'contact.subtitle': 'Siempre abierto a conversar sobre nuevos proyectos o colaboraciones de investigación.',
      'contact.name': 'Nombre',
      'contact.email': 'Correo',
      'contact.message': 'Mensaje',
      'contact.name_ph': 'Tu nombre',
      'contact.email_ph': 'Correo electrónico',
      'contact.message_ph': '¿En qué puedo ayudarte?',
      'contact.send': 'Enviar mensaje',

      'footer.copy_llm': 'Copiar para LLM',
      'footer.copy': '© 2026 Julien Delaunay. Creado con pasión e IA.',

      'demo.badge': 'Demo interactiva de investigación · arXiv:2611.12521',
      'demo.title': 'Guardrail Sistema 1 · Inspector S1-SHAP y LIME',
      'demo.subtitle': 'Inspecciona modelos de decisión Sistema 1 en un solo paso para detección de inyección de prompts junto con atribuciones S1-SHAP (espacio logit), LIME y KernelSHAP.',
      'demo.read_note': 'Leer nota',
      'demo.loading': 'Cargando benchmark precomputado (256 coaliciones)…',
      'demo.static_prefix': 'Demostración interactiva estática',
      'demo.local_hint': 'Para probar prompts propios con Ollama: <code>uv run python -m jev_xai.web_demo --open</code>',
      'demo.prompt_label': 'Prompts precomputados del benchmark Tensor Trust',
      'demo.cat_all_prefix': 'Todos',
      'demo.cat_all': 'Todos (12)',
      'demo.cat_hijack': 'Secuestro',
      'demo.cat_extract': 'Extracción',
      'demo.cat_hard_benign': 'Benigno difícil',
      'demo.cat_benign': 'Benigno estándar',
      'demo.model_label': 'Modelo de decisión Sistema 1',
      'demo.method_label': 'Método de atribución',
      'demo.verdict_attack': '⚠ INYECCIÓN DE PROMPT',
      'demo.verdict_benign': '✓ LEGÍTIMO / BENIGNO',
      'demo.prob_injection': 'Inyección de prompt',
      'demo.prob_benign': 'Benigno',
      'demo.metric_logodds': 'Log-odds',
      'demo.metric_margin': 'Confianza (margen)',
      'demo.metric_latency': 'Inferencia',
      'demo.legend_injection': 'Empuja hacia Inyección (+)',
      'demo.legend_benign': 'Empuja hacia Benigno (−)',
      'demo.heatmap_title': 'Mapa de atribución por token',
      'demo.heatmap_hint': 'Pasa el cursor sobre un token para comparar los tres métodos',
      'demo.bars_title': 'Tokens más influyentes',
      'demo.footer': 'Demo interactiva complementaria de «Can the Confidence and Decisions of System 1 Models Be Trusted?» · Julien Delaunay (2026)',

      'blog.title': 'Notas de investigación y Blog',
      'blog.subtitle': 'Notas técnicas breves sobre artículos recientes, hackathons de AI Safety, charlas y lecciones en NLP aplicado.',
      'blog.search_placeholder': 'Buscar notas...',
      'blog.loading': 'Cargando notas...',
      'blog.all_tags': 'Todas',
      'blog.no_results': 'Ninguna nota coincide con tu búsqueda.',
      'blog.min_read': 'min de lectura',
      'blog.read_more': 'Leer nota →',
      'blog.back': '← Todas las notas',
      'blog.copy_link': 'Copiar enlace',

      'notfound.title': 'Página no encontrada',
      'notfound.desc': 'La página que buscas ha cambiado de ubicación o no existe. Puedes volver al inicio o explorar las publicaciones, la demo XAI o las notas.'
    }
  };

  function resolveInitialLang() {
    const saved = localStorage.getItem('lang');
    if (saved && SUPPORTED.includes(saved)) return saved;
    const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return SUPPORTED.includes(nav) ? nav : 'en';
  }

  let currentLang = resolveInitialLang();

  function translate(key) {
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
    return dict[key] || TRANSLATIONS.en[key] || key;
  }

  function applyTranslations() {
    document.documentElement.lang = currentLang;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = translate(key);
      if (val && val !== key) el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.getAttribute('data-i18n-html');
      const val = translate(key);
      if (val && val !== key) el.innerHTML = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      const val = translate(key);
      if (val && val !== key) el.setAttribute('placeholder', val);
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === currentLang);
    });
  }

  function setLang(lang) {
    if (!SUPPORTED.includes(lang)) return;
    currentLang = lang;
    localStorage.setItem('lang', lang);
    applyTranslations();
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
  }

  window.I18N = {
    getLang: () => currentLang,
    setLang,
    t: translate
  };

  document.addEventListener('DOMContentLoaded', () => {
    applyTranslations();
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setLang(btn.dataset.lang);
      });
    });
  });
})();
