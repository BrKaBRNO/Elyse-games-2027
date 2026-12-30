import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  onSnapshot,
} from 'firebase/firestore';
import {
  ShieldAlert,
  Sparkles,
  Users,
  Bot,
  UserPlus,
  X,
  Newspaper,
  Landmark,
  Flame,
  EyeOff,
  Handshake,
  Copy,
  Check,
  AlertTriangle,
  Globe,
  BarChart3,
  UserCheck,
  Megaphone,
  TrendingUp,
  Lock,
  Unlock,
  RefreshCw,
  Award,
  ArrowRight,
  LogOut,
  FileText,
  Scale,
  Briefcase,
  DollarSign,
} from 'lucide-react';

// ============================================================================
// 1. CONFIGURATION FIREBASE & GEMINI (PRÊTE POUR GITHUB + VERCEL)
// ============================================================================
const firebaseConfig = {
  apiKey: 'AIzaSyAlmyDy6QEGg9ed93Hl_Be_utorI7NNV34',
  authDomain: 'elysee-games-2027.firebaseapp.com',
  projectId: 'elysee-games-2027',
  storageBucket: 'elysee-games-2027.firebasestorage.app',
  messagingSenderId: '991172016200',
  appId: '1:991172016200:web:52f20f298fb4970609c07d',
  measurementId: 'G-H2K4FXX00D',
};

let db = null;
try {
  const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  db = getFirestore(app);
} catch (err) {
  console.warn('Firebase non initialisé, bascule en mode local:', err);
}

const getGeminiApiKey = () => {
  try {
    return (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY) || '';
  } catch {
    return '';
  }
};

// ============================================================================
// 2. CONSTANTES, CALENDRIER OFFICIEL 2027 & RÈGLES DE L'IA
// ============================================================================
const NO_REAL_CANDIDATES_RULE = `RÈGLE ABSOLUE : Ignore totalement les candidatures réelles et les personnalités politiques réelles de l'élection présidentielle française 2027. Il est STRICTEMENT INTERDIT de citer, d'inventer ou de faire intervenir des candidats réels. Les SEULS candidats officiels autorisés sont les joueurs humains et les candidatures IA créées dans ce salon.`;

const HISTORICAL_PLAYBOOK_RULE = `INSPIRATION HISTORIQUE RÉELLE : Base tes rebondissements, scandales et retournements de situation sur de véritables mécanismes observés lors des élections présidentielles et des grandes mairies françaises (feuilles d'impôts, financements occultes, surfacturation de meetings, dossiers montés, écoutes, ralliements-surprises, duels fratricides), mais transpose-les 100 % sur les candidats fictifs du salon.`;

const OFFICIAL_MILESTONES = [
  { id: 'parrainages', date: '2027-03-05', label: '5 mars : Fin des parrainages' },
  { id: 'liste', date: '2027-03-09', label: '9 mars : Liste officielle' },
  { id: 'campagne', date: '2027-03-29', label: '29 mars : Campagne officielle' },
  { id: 'tour1', date: '2027-04-11', label: '11 avril : 1er Tour' },
  { id: 'tour2', date: '2027-04-25', label: '25 avril : 2nd Tour' },
];

const WEALTH_PRESETS = {
  Modeste: { treasury: 120, blackCash: 10, label: 'Modeste' },
  'Classe moyenne / Aisée': { treasury: 250, blackCash: 40, label: 'Classe moyenne / Aisée' },
  Fortuné: { treasury: 480, blackCash: 120, label: 'Fortuné' },
  'Multimillionnaire / Milliardaire': { treasury: 900, blackCash: 300, label: 'Multimillionnaire / Milliardaire' },
};

const SENIORITY_LABELS = {
  1: 'Débutant outsider',
  2: 'Élu local',
  3: 'Parlementaire confirmé',
  4: 'Vieux routier de la République',
  5: 'Dinosaure politique',
};

const AFFAIR_CATEGORIES = {
  Financier: { color: 'bg-amber-500/20 text-amber-300 border-amber-400/40', icon: DollarSign },
  Judiciaire: { color: 'bg-rose-500/20 text-rose-300 border-rose-400/40', icon: Scale },
  Sordide: { color: 'bg-purple-500/20 text-purple-300 border-purple-400/40', icon: EyeOff },
  Personnel: { color: 'bg-pink-500/20 text-pink-300 border-pink-400/40', icon: Flame },
  Diplomatique: { color: 'bg-sky-500/20 text-sky-300 border-sky-400/40', icon: Globe },
  Institutionnel: { color: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40', icon: Landmark },
};

const DECLARATION_VENUES = [
  { id: 'jt20h', label: 'JT de 20h', bonus: '+1,8 % popularité, fort écho chez les Retraités', boost: 1.8 },
  { id: 'fief', label: 'Ville natale / Fief local', bonus: '+1,4 % popularité, ancrage Actifs', boost: 1.4 },
  { id: 'place', label: 'Grande place publique', bonus: '+2,0 % popularité, risque de contre-manifestation', boost: 2.0 },
  { id: 'reseaux', label: 'Vidéo choc sur les réseaux', bonus: '+1,6 % popularité, impact fort chez les Jeunes', boost: 1.6 },
];

const QUICK_ACTIONS = [
  {
    id: 'tax_cut',
    label: 'Baisse d’impôts pour les ménages',
    category: 'Financier',
    text: 'Annoncer une baisse massive d’impôts sur le revenu financée par la croissance.',
  },
  {
    id: 'austerity',
    label: 'Plan d’économies à Bercy',
    category: 'Institutionnel',
    text: 'Proposer 20 Md€ d’économies sur les dépenses publiques et les collectivités.',
  },
  {
    id: 'tv_clash',
    label: 'Clash télévisé agressif',
    category: 'Personnel',
    text: 'Attaquer frontalement un concurrent sur son intégrité et son passé en direct.',
  },
  {
    id: 'eu_speech',
    label: 'Discours européen à Bruxelles',
    category: 'Diplomatique',
    text: 'Défendre la souveraineté industrielle et le pacte de stabilité à Bruxelles.',
  },
  {
    id: 'social_plan',
    label: 'Grand plan santé & pouvoir d’achat',
    category: 'Institutionnel',
    text: 'Promettre des recrutements massifs à l’hôpital et un bouclier énergétique.',
  },
];

// ============================================================================
// 3. UTILITAIRES MÉTIER
// ============================================================================
function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i += 1) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function getOfficialCandidates(candidates = [], onlyActive = false) {
  return (candidates || []).filter((c) => {
    const isOfficial = !c.isNonCandidateBot;
    const isActive = !c.withdrawn;
    return isOfficial && (onlyActive ? isActive : true);
  });
}

function generateSampleBio(gender, age, seniority) {
  const prefix =
    gender === 'Femme'
      ? 'Ancienne élue'
      : gender === 'Homme'
        ? 'Ancien élu'
        : 'Figure publique';
  if (seniority <= 2) {
    return `${prefix} de ${age} ans, issue de la société civile, décidée à bousculer les codes du système politique.`.slice(0, 140);
  }
  if (seniority <= 3) {
    return `${prefix} de ${age} ans au parlement, pragmatique et très implantée dans les territoires ruraux et urbains.`.slice(0, 140);
  }
  return `${prefix} de ${age} ans, vieux routier des ministères au carnet d’adresses redouté dans toute la République.`.slice(0, 140);
}

function generateSampleProgram(seniority = 3) {
  if (seniority <= 2) {
    return {
      programSummary: 'Renouveler la vie démocratique et rendre du pouvoir d’achat aux actifs.',
      programPillars: [
        'Baisse ciblée des cotisations salariales et simplification fiscale.',
        'Plan d’urgence pour l’hôpital public, le logement et la transition énergétique.',
        'Référendum d’initiative citoyenne et non-cumul strict des mandats.',
      ],
    };
  }
  return {
    programSummary: 'Restaurer l’autorité de l’État, redresser les comptes et protéger la France.',
    programPillars: [
      'Trajectoire sérieuse de désendettement sous les 3 % de déficit d’ici 2030.',
      'Réindustrialisation stratégique et souveraineté énergétique européenne.',
      'Fermeté républicaine sur la sécurité, la justice et l’éducation.',
    ],
  };
}

function estimateBudgetImpact(actionText = '', category = 'Institutionnel') {
  const lower = (actionText || '').toLowerCase();
  if (/(économie|austérité|baisse.*dépense|coupe|réforme retraite)/.test(lower)) {
    return { mdEur: -12.5, deficitDelta: -0.4, label: '-12,5 Md€ (-0,40 pt PIB)' };
  }
  if (/(baisse.*impôt|bouclier|recrutement|plan santé|massive|pouvoir d’achat|hôpital)/.test(lower)) {
    return { mdEur: 14.0, deficitDelta: 0.45, label: '+14,0 Md€ (+0,45 pt PIB)' };
  }
  if (category === 'Diplomatique') {
    return { mdEur: 1.5, deficitDelta: 0.05, label: '+1,5 Md€ (+0,05 pt PIB)' };
  }
  return { mdEur: 0, deficitDelta: 0, label: 'Neutre (0 Md€)' };
}

function evaluateActionResistance(candidate, actionText = '', actionCategory = 'Institutionnel', finances = { deficit: 5.4 }) {
  const resistances = [];
  const contradictions = [];
  let riskScore = 15;
  const lower = (actionText || '').toLowerCase();
  const budget = estimateBudgetImpact(actionText, actionCategory);

  if (budget.deficitDelta > 0 && finances.deficit >= 3.0) {
    resistances.push('Bruxelles, marchés financiers & Bercy (déficit > 3 %)');
    riskScore += 28;
  } else if (budget.deficitDelta < 0) {
    resistances.push('Syndicats, fonctionnaires et retraités');
    riskScore += 24;
  }

  if (/(clash|intégrité|passé|scandale|attaquer)/.test(lower)) {
    resistances.push('Presse & opinion indécise');
    riskScore += 22;
    if ((candidate?.casseroles || 0) >= 40) {
      contradictions.push('Risque d’effet boomerang vu vos propres casseroles.');
      riskScore += 18;
    }
  }

  if (candidate?.wealth === 'Multimillionnaire / Milliardaire' && /(impôt|pauvre|social|ouvrier)/.test(lower)) {
    contradictions.push('Décalage perçu avec votre fortune personnelle.');
    riskScore += 15;
  }

  const boundedRisk = Math.min(85, Math.max(10, riskScore));
  const level =
    boundedRisk >= 65 ? 'Critique' : boundedRisk >= 45 ? 'Élevé' : boundedRisk >= 28 ? 'Modéré' : 'Faible';

  return {
    level,
    failChance: boundedRisk,
    leakChance: Math.min(80, Math.round(boundedRisk * 0.7)),
    resistances: resistances.length ? resistances : ['Aucune résistance majeure identifiée'],
    contradictions: contradictions.length ? contradictions : ['Action globalement cohérente avec votre ligne'],
    budget,
  };
}

function computeElectionResults(candidatesList = [], undecidedPct = 24, isSecondRound = false) {
  const activeOfficialCandidates = getOfficialCandidates(candidatesList, true);
  if (activeOfficialCandidates.length === 0) return [];

  const baseTotal = activeOfficialCandidates.reduce(
    (sum, c) => sum + Math.max(0.5, Number(c.poll ?? c.intentionVote ?? 10)),
    0
  );
  const poolToDistribute = Math.max(0, Math.min(45, Number(undecidedPct) || 0));

  const rawScores = activeOfficialCandidates.map((c) => {
    const baseShare = (Math.max(0.5, Number(c.poll ?? c.intentionVote ?? 10)) / baseTotal) * (100 - poolToDistribute);
    const randomUndecidedBoost = Math.random() * poolToDistribute;
    return { candidate: c, raw: baseShare + randomUndecidedBoost };
  });

  const grandTotal = rawScores.reduce((sum, item) => sum + item.raw, 0) || 1;
  const finalResults = rawScores
    .map((item) => ({
      ...item.candidate,
      electionScore: Number(((item.raw / grandTotal) * 100).toFixed(2)),
    }))
    .sort((a, b) => b.electionScore - a.electionScore);

  return isSecondRound ? finalResults.slice(0, 2) : finalResults;
}

function CandidateAvatar({ candidate, size = 'md' }) {
  const dim = size === 'lg' ? 'w-14 h-14 text-lg' : size === 'sm' ? 'w-8 h-8 text-xs' : 'w-11 h-11 text-sm';
  if (candidate?.photoUrl) {
    return (
      <img
        src={candidate.photoUrl}
        alt={candidate.name}
        className={`${dim} rounded-2xl object-cover border border-amber-400/50 shadow shrink-0`}
      />
    );
  }
  const initials = (candidate?.name || 'C')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <div
      className={`${dim} rounded-2xl bg-gradient-to-br from-indigo-600 to-amber-500 text-white font-black flex items-center justify-center border border-white/20 shadow shrink-0`}
    >
      {initials}
    </div>
  );
}

// ============================================================================
// 4. COMPOSANT PRINCIPAL
// ============================================================================
export default function App() {
  // Navigation principale : 'home' | 'create_candidate' | 'game'
  const [screen, setScreen] = useState('home');
  const [roomCode, setRoomCode] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joinError, setJoinError] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  // Données synchronisées du salon
  const [roomData, setRoomData] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);

  // Onglets en jeu
  const [activeTab, setActiveTab] = useState('profil'); // 'profil' | 'indicateurs' | 'actions' | 'presse' | 'crypte' | 'ralliements' | 'candidats'

  // Formulaire de création du candidat joueur
  const [candName, setCandName] = useState('');
  const [candGender, setCandGender] = useState('Homme');
  const [candAge, setCandAge] = useState(44);
  const [candBio, setCandBio] = useState('');
  const [candProgramSummary, setCandProgramSummary] = useState('');
  const [candAxe1, setCandAxe1] = useState('');
  const [candAxe2, setCandAxe2] = useState('');
  const [candAxe3, setCandAxe3] = useState('');
  const [candSeniority, setCandSeniority] = useState(3);
  const [candWealth, setCandWealth] = useState('Classe moyenne / Aisée');
  const [candPhotoUrl, setCandPhotoUrl] = useState('');

  // Action du tour
  const [actionText, setActionText] = useState('');
  const [actionCategory, setActionCategory] = useState('Institutionnel');
  const [showRiskModal, setShowRiskModal] = useState(false);
  const [pendingEvaluation, setPendingEvaluation] = useState(null);
  const [isResolving, setIsResolving] = useState(false);
  const [newsContextInput, setNewsContextInput] = useState('');

  // Modale création de candidature IA officielle
  const [showCreateAICandidateModal, setShowCreateAICandidateModal] = useState(false);
  const [aiCandName, setAiCandName] = useState('');
  const [aiCandGender, setAiCandGender] = useState('Non-binaire / Neutre');
  const [aiCandAge, setAiCandAge] = useState(46);
  const [aiCandBio, setAiCandBio] = useState('');
  const [aiCandProgramSummary, setAiCandProgramSummary] = useState('');
  const [aiCandAxe1, setAiCandAxe1] = useState('');
  const [aiCandAxe2, setAiCandAxe2] = useState('');
  const [aiCandAxe3, setAiCandAxe3] = useState('');
  const [aiCandSeniority, setAiCandSeniority] = useState(3);
  const [aiCandWealth, setAiCandWealth] = useState('Classe moyenne / Aisée');

  // Modale déclaration de candidature
  const [showDeclareModal, setShowDeclareModal] = useState(false);

  // Offre occulte / Canal crypté
  const [selectedOffer, setSelectedOffer] = useState(null);

  // Persistance locale & synchronisation Firestore
  const saveRoom = async (code, updated) => {
    setRoomData(updated);
    try {
      localStorage.setItem(`elysee2027_room_${code}`, JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
    if (db && code) {
      try {
        await setDoc(doc(db, 'rooms', code), updated, { merge: true });
      } catch (err) {
        console.warn('Firestore write fallback local:', err);
      }
    }
  };

  useEffect(() => {
    if (!roomCode || !db) return undefined;
    const unsub = onSnapshot(
      doc(db, 'rooms', roomCode),
      (snap) => {
        if (snap.exists()) {
          setRoomData(snap.data());
        }
      },
      (err) => {
        console.warn('Firestore snapshot error:', err);
      }
    );
    return () => unsub();
  }, [roomCode]);

  const currentCandidate = useMemo(() => {
    return (roomData?.candidates || []).find((c) => c.id === currentUserId) || null;
  }, [roomData, currentUserId]);

  const officialCandidates = useMemo(() => {
    return getOfficialCandidates(roomData?.candidates || []);
  }, [roomData]);

  // Créer une nouvelle partie isolée
  const handleCreateRoom = async () => {
    const newCode = generateRoomCode();
    const todayStr = new Date().toLocaleDateString('fr-FR');
    const initialRoom = {
      code: newCode,
      createdAt: new Date().toISOString(),
      turn: 1,
      gameDate: '2027-02-15',
      phase: 'campaign', // 'campaign' | 'round1_results' | 'round2_results'
      undecidedPct: 26,
      newsContext: `Actualité réelle du ${todayStr} : débats sur le pouvoir d’achat, les finances publiques et les tensions internationales.`,
      finances: {
        deficit: 5.4,
        debt: 113.0,
        rating: 'AA-',
        oat10y: 3.15,
        euPressure: 'Élevée (procédure déficit excessif)',
      },
      candidates: [],
      dispatches: [
        {
          id: 'init-dispatch',
          turn: 0,
          date: todayStr,
          title: 'Ouverture de la course à l’Élysée 2027',
          category: 'Institutionnel',
          summary:
            'Les prétendants préparent leur entrée en campagne officielle. Les sondages restent très ouverts avec un bloc d’indécis majeur.',
          diplomacy: 'Washington et Bruxelles observent de près le lancement de la campagne française.',
          markets: 'Les marchés surveillent le déficit à 5,4 % du PIB et le taux OAT 10 ans à 3,15 %.',
          scandalAlert: null,
        },
      ],
      pressHeadlines: [
        {
          paper: 'Le Canard Déchaîné',
          region: 'FR',
          title: 'Les prétendants affûtent leurs couteaux avant le 5 mars',
          snippet: 'Entre promesses chiffrées et vieilles rancœurs, les couloirs de la République bruissent déjà.',
        },
        {
          paper: 'The Washington Post',
          region: 'US',
          title: 'France enters a volatile 2027 presidential race',
          quote: '"Paris faces a historic test of fiscal discipline and political realignment."',
          snippet: 'Washington s’interroge sur la solidité de l’alliance transatlantique selon l’issue du scrutin.',
        },
        {
          paper: 'Der Spiegel',
          region: 'EU',
          title: 'Sorge in Berlin über Frankreichs Haushalt',
          quote: '"Die 5,4-Prozent-Defizitmarke setzt die Eurozone unter Druck."',
          snippet: 'L’Allemagne redoute de nouveaux dérapages budgétaires à Paris en 2027.',
        },
        {
          paper: 'The Economist',
          region: 'EU',
          title: 'Can France fix its deficit without sparking revolt?',
          quote: '"The undecided bloc holds the keys to the Élysée."',
          snippet: 'La revue britannique souligne l’importance décisive des électeurs indécis.',
        },
      ],
      crypticOffers: [],
      electionResults: null,
    };
    setRoomCode(newCode);
    setNewsContextInput(initialRoom.newsContext);
    await saveRoom(newCode, initialRoom);
    setScreen('create_candidate');
  };

  // Rejoindre une partie existante
  const handleJoinRoom = async (e) => {
    e.preventDefault();
    setJoinError('');
    const code = joinCodeInput.trim().toUpperCase();
    if (code.length < 4) {
      setJoinError('Merci de saisir un code de salon valide (5 caractères).');
      return;
    }

    let found = null;
    if (db) {
      try {
        const snap = await getDoc(doc(db, 'rooms', code));
        if (snap.exists()) found = snap.data();
      } catch (err) {
        console.warn('Erreur lecture Firestore:', err);
      }
    }
    if (!found) {
      try {
        const raw = localStorage.getItem(`elysee2027_room_${code}`);
        if (raw) found = JSON.parse(raw);
      } catch {
        // ignore
      }
    }

    if (!found) {
      setJoinError(`Aucune partie trouvée pour le code « ${code} ». Vérifiez le code fourni par l’hôte.`);
      return;
    }

    setRoomCode(code);
    setRoomData(found);
    setNewsContextInput(found.newsContext || '');
    setScreen('create_candidate');
  };

  // Import photo locale
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCandPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Création du candidat joueur
  const handleCreatePlayerCandidate = async (e) => {
    e.preventDefault();
    if (!candName.trim() || !roomData) return;

    const preset = WEALTH_PRESETS[candWealth] || WEALTH_PRESETS['Classe moyenne / Aisée'];
    const newId = `player-${Date.now()}`;
    const newCand = {
      id: newId,
      name: candName.trim(),
      isHuman: true,
      isOfficialAICandidate: false,
      isNonCandidateBot: false,
      hasDeclared: false,
      declarationVenue: null,
      gender: candGender,
      age: Number(candAge) || 44,
      bio: candBio.trim().slice(0, 140) || generateSampleBio(candGender, candAge, candSeniority),
      programSummary: candProgramSummary.trim() || generateSampleProgram(candSeniority).programSummary,
      programPillars: [
        candAxe1.trim() || generateSampleProgram(candSeniority).programPillars[0],
        candAxe2.trim() || generateSampleProgram(candSeniority).programPillars[1],
        candAxe3.trim() || generateSampleProgram(candSeniority).programPillars[2],
      ],
      seniority: Number(candSeniority) || 3,
      network: Math.min(95, 25 + (Number(candSeniority) || 3) * 14),
      casseroles: Math.min(90, 10 + (Number(candSeniority) || 3) * 15),
      wealth: candWealth,
      photoUrl: candPhotoUrl || '',
      treasury: preset.treasury,
      blackCash: preset.blackCash,
      heat: 12,
      internationalCredibility: 56,
      poll: 14.0,
      intentionVote: 14.0,
      segments: { Retraités: 48, Jeunes: 50, Femmes: 49, Actifs: 51, Patrons: 48 },
      withdrawn: false,
      endorsing: null,
      lastAction: null,
    };

    const updated = {
      ...roomData,
      candidates: [...(roomData.candidates || []), newCand],
    };
    setCurrentUserId(newId);
    await saveRoom(roomCode, updated);
    setScreen('game');
    setActiveTab('profil');
  };

  // Déclaration officielle de candidature
  const handleDeclareCandidacy = async (venue) => {
    if (!currentCandidate || !roomData) return;
    const updatedCandidates = roomData.candidates.map((c) => {
      if (c.id !== currentCandidate.id) return c;
      return {
        ...c,
        hasDeclared: true,
        declarationVenue: venue.label,
        poll: Number((Number(c.poll) + venue.boost).toFixed(1)),
        intentionVote: Number((Number(c.intentionVote) + venue.boost).toFixed(1)),
      };
    });
    const newDispatch = {
      id: `decl-${Date.now()}`,
      turn: roomData.turn,
      date: new Date().toLocaleDateString('fr-FR'),
      title: `${currentCandidate.name} se déclare officiellement !`,
      category: 'Institutionnel',
      summary: `Annonce effectuée depuis : ${venue.label}. Impact immédiat : ${venue.bonus}.`,
      diplomacy: 'Les chancelleries européennes prennent note de cette entrée en lice officielle.',
      markets: 'Réaction mesurée sur l’OAT 10 ans en attendant le chiffrage du programme.',
      scandalAlert: null,
    };
    await saveRoom(roomCode, {
      ...roomData,
      candidates: updatedCandidates,
      dispatches: [newDispatch, ...(roomData.dispatches || [])],
    });
    setShowDeclareModal(false);
  };

  // Création d'une candidature IA officielle en cours de partie
  const handleCreateOfficialAICandidate = async (e) => {
    e.preventDefault();
    if (!aiCandName.trim() || !roomData) return;
    const preset = WEALTH_PRESETS[aiCandWealth] || WEALTH_PRESETS['Classe moyenne / Aisée'];
    const newAI = {
      id: `ai-cand-${Date.now()}`,
      name: aiCandName.trim(),
      isHuman: false,
      isOfficialAICandidate: true,
      isNonCandidateBot: false,
      hasDeclared: true,
      declarationVenue: 'Communiqué officiel',
      gender: aiCandGender,
      age: Number(aiCandAge) || 46,
      bio: aiCandBio.trim().slice(0, 140) || 'Candidat IA officiel propulsé pour bouleverser l’équilibre du scrutin.',
      programSummary: aiCandProgramSummary.trim() || generateSampleProgram(aiCandSeniority).programSummary,
      programPillars: [
        aiCandAxe1.trim() || generateSampleProgram(aiCandSeniority).programPillars[0],
        aiCandAxe2.trim() || generateSampleProgram(aiCandSeniority).programPillars[1],
        aiCandAxe3.trim() || generateSampleProgram(aiCandSeniority).programPillars[2],
      ],
      seniority: Number(aiCandSeniority) || 3,
      network: Math.min(95, 25 + (Number(aiCandSeniority) || 3) * 14),
      casseroles: Math.min(90, 10 + (Number(aiCandSeniority) || 3) * 15),
      wealth: aiCandWealth,
      treasury: preset.treasury,
      blackCash: preset.blackCash,
      heat: 15,
      internationalCredibility: 55,
      poll: 11.0,
      intentionVote: 11.0,
      segments: { Retraités: 46, Jeunes: 48, Femmes: 47, Actifs: 49, Patrons: 50 },
      withdrawn: false,
      endorsing: null,
    };
    await saveRoom(roomCode, {
      ...roomData,
      candidates: [...(roomData.candidates || []), newAI],
    });
    setAiCandName('');
    setAiCandBio('');
    setAiCandProgramSummary('');
    setAiCandAxe1('');
    setAiCandAxe2('');
    setAiCandAxe3('');
    setShowCreateAICandidateModal(false);
  };

  // Soumettre une action avec vérification des risques
  const handlePrepareAction = (text, category) => {
    const evaluation = evaluateActionResistance(
      currentCandidate,
      text,
      category,
      roomData?.finances || { deficit: 5.4 }
    );
    setActionText(text);
    setActionCategory(category);
    if (evaluation.level === 'Élevé' || evaluation.level === 'Critique') {
      setPendingEvaluation(evaluation);
      setShowRiskModal(true);
    } else {
      executeTurnAction(text, category, evaluation);
    }
  };

  // Résolution du tour (avec appel Gemini optionnel si clé présente + fallback fiable)
  const executeTurnAction = async (text, category, evaluation) => {
    if (!roomData || !currentCandidate) return;
    setShowRiskModal(false);
    setIsResolving(true);

    const rollFail = Math.random() * 100 < evaluation.failChance;
    const rollLeak = rollFail && Math.random() * 100 < evaluation.leakChance;

    const deficitAfter = Number(
      Math.max(1.5, Math.min(9.9, (roomData.finances?.deficit || 5.4) + evaluation.budget.deficitDelta)).toFixed(2)
    );
    const oatAfter = Number((2.6 + deficitAfter * 0.12).toFixed(2));
    const ratingAfter = deficitAfter >= 6.5 ? 'A+' : deficitAfter >= 4.5 ? 'AA-' : 'AA';

    const pollDelta = rollFail ? (rollLeak ? -2.2 : -1.1) : 1.6;
    const updatedCandidates = roomData.candidates.map((c) => {
      if (c.id !== currentCandidate.id) return c;
      const newPoll = Number(Math.max(2, Math.min(55, Number(c.poll) + pollDelta)).toFixed(1));
      return {
        ...c,
        poll: newPoll,
        intentionVote: newPoll,
        heat: Math.min(100, c.heat + (rollLeak ? 18 : 2)),
        lastAction: text,
      };
    });

    let dispatchSummary = rollFail
      ? rollLeak
        ? `FIASCO RÉVÉLÉ : la tentative de ${currentCandidate.name} (« ${text} ») a capoté et a fuité dans la presse. Chute de ${Math.abs(pollDelta)} pt.`
        : `Résistances fortes face à l’action de ${currentCandidate.name} (« ${text} »). L’opération est restée sans effet notable.`
      : `Coup réussi pour ${currentCandidate.name} (« ${text} ») ! L’opinion salue l’initiative (+${pollDelta} pt).`;

    const apiKey = getGeminiApiKey();
    if (apiKey) {
      try {
        const prompt = `${NO_REAL_CANDIDATES_RULE}\n${HISTORICAL_PLAYBOOK_RULE}\nDate réelle : ${new Date().toLocaleDateString('fr-FR')}.\nContexte : ${roomData.newsContext}\nCandidat : ${currentCandidate.name} (Action : "${text}", Catégorie : ${category}, Échec : ${rollFail}, Fuite presse : ${rollLeak}, Déficit France : ${deficitAfter}%). Rédige en 2 phrases percutantes et journalistiques le résumé de la Dépêche du lendemain en français.`;
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          }
        );
        const data = await res.json();
        const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (aiText) dispatchSummary = aiText.trim();
      } catch (err) {
        console.warn('Gemini fallback local actif:', err);
      }
    }

    const newDispatch = {
      id: `turn-${Date.now()}`,
      turn: roomData.turn,
      date: new Date().toLocaleDateString('fr-FR'),
      title: rollLeak ? `SCANDALE : Fiasco pour ${currentCandidate.name}` : `Tour ${roomData.turn} : ${category}`,
      category,
      summary: dispatchSummary,
      diplomacy: `Bruxelles surveille le déficit français désormais estimé à ${deficitAfter} % du PIB.`,
      markets: `Note souveraine : ${ratingAfter} | Taux OAT 10 ans : ${oatAfter} %.`,
      scandalAlert: rollLeak ? `Fiasco éventé sur « ${text} » !` : null,
    };

    const nextOffer =
      Math.random() < 0.45
        ? [
            {
              id: `offer-${Date.now()}`,
              sender: 'Officine Intermédiaire (Canal Crypté)',
              title: 'Dossier compromettant sur un concurrent',
              costBlackCash: 35,
              riskPct: 35,
              description: 'Moyennant 35 k€ en caisse noire, nous faisons fuiter un dossier financier explosif.',
            },
            ...(roomData.crypticOffers || []),
          ]
        : roomData.crypticOffers || [];

    await saveRoom(roomCode, {
      ...roomData,
      turn: roomData.turn + 1,
      undecidedPct: Number(Math.max(8, Math.min(42, (roomData.undecidedPct || 26) + (rollFail ? 2.0 : -1.5))).toFixed(1)),
      finances: {
        ...roomData.finances,
        deficit: deficitAfter,
        oat10y: oatAfter,
        rating: ratingAfter,
      },
      candidates: updatedCandidates,
      dispatches: [newDispatch, ...(roomData.dispatches || [])].slice(0, 12),
      crypticOffers: nextOffer,
    });

    setActionText('');
    setIsResolving(false);
    setActiveTab('presse');
  };

  // Gérer un ralliement / retrait
  const handleWithdrawAndEndorse = async (targetCandidate) => {
    if (!currentCandidate || !targetCandidate || !roomData) return;
    const transfer = Number((Number(currentCandidate.poll) * 0.65).toFixed(1));
    const updatedCandidates = roomData.candidates.map((c) => {
      if (c.id === currentCandidate.id) {
        return { ...c, withdrawn: true, endorsing: targetCandidate.name, poll: 0, intentionVote: 0 };
      }
      if (c.id === targetCandidate.id) {
        const nextPoll = Number((Number(c.poll) + transfer).toFixed(1));
        return { ...c, poll: nextPoll, intentionVote: nextPoll };
      }
      return c;
    });
    const newDispatch = {
      id: `rally-${Date.now()}`,
      turn: roomData.turn,
      date: new Date().toLocaleDateString('fr-FR'),
      title: `COUP DE THÉÂTRE : ${currentCandidate.name} se retire et soutient ${targetCandidate.name}`,
      category: 'Institutionnel',
      summary: `Accord secret de retrait conclu avec transfert estimé de +${transfer} pts d’intentions de vote.`,
      diplomacy: 'Les capitales européennes saluent une clarification du paysage politique.',
      markets: 'Légère détente sur les taux français suite à ce ralliement.',
      scandalAlert: null,
    };
    await saveRoom(roomCode, {
      ...roomData,
      candidates: updatedCandidates,
      dispatches: [newDispatch, ...(roomData.dispatches || [])],
    });
  };

  // Traiter une offre occulte
  const handleResolveCrypticOffer = async (offer, mode) => {
    if (!roomData || !currentCandidate) return;
    const remainingOffers = (roomData.crypticOffers || []).filter((o) => o.id !== offer.id);
    let updatedCandidates = [...roomData.candidates];
    let alertText = null;

    if (mode === 'accept_discreet' || mode === 'accept_standard') {
      const cost = mode === 'accept_discreet' ? offer.costBlackCash + 20 : offer.costBlackCash;
      const risk = mode === 'accept_discreet' ? Math.max(10, offer.riskPct - 18) : offer.riskPct + (currentCandidate.heat > 40 ? 15 : 0);
      const leaked = Math.random() * 100 < risk;
      if (leaked) alertText = `SCANDALE D’ÉTAT : ${currentCandidate.name} a été pris la main dans le sac avec le Canal Crypté !`;
      updatedCandidates = updatedCandidates.map((c) => {
        if (c.id !== currentCandidate.id) return c;
        return {
          ...c,
          blackCash: Math.max(0, c.blackCash - cost),
          heat: Math.min(100, c.heat + (leaked ? 30 : 8)),
          poll: Number(Math.max(1, c.poll + (leaked ? -3.5 : 2.2)).toFixed(1)),
        };
      });
    } else if (mode === 'denounce') {
      updatedCandidates = updatedCandidates.map((c) =>
        c.id === currentCandidate.id ? { ...c, poll: Number((c.poll + 1.4).toFixed(1)), heat: Math.max(0, c.heat - 10) } : c
      );
    }

    await saveRoom(roomCode, {
      ...roomData,
      candidates: updatedCandidates,
      crypticOffers: remainingOffers,
      dispatches: alertText
        ? [
            {
              id: `scandal-${Date.now()}`,
              turn: roomData.turn,
              date: new Date().toLocaleDateString('fr-FR'),
              title: 'ALERTE ROUGE — Canal Crypté éventé',
              category: 'Judiciaire',
              summary: alertText,
              diplomacy: 'La presse internationale s’empare de l’affaire.',
              markets: 'Tension immédiate sur l’OAT 10 ans.',
              scandalAlert: alertText,
            },
            ...(roomData.dispatches || []),
          ]
        : roomData.dispatches,
    });
    setSelectedOffer(null);
  };

  // Lancer la soirée électorale (11 avril / 25 avril 2027)
  const handleRunElection = async (isSecondRound = false) => {
    if (!roomData) return;
    const pool = isSecondRound ? roomData.electionResults?.slice(0, 2) || roomData.candidates : roomData.candidates;
    const results = computeElectionResults(pool, roomData.undecidedPct, isSecondRound);
    await saveRoom(roomCode, {
      ...roomData,
      phase: isSecondRound ? 'round2_results' : 'round1_results',
      electionResults: results,
    });
  };

  const handleCopyCode = () => {
    if (!roomCode) return;
    navigator.clipboard?.writeText(roomCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  // ==========================================================================
  // ÉCRAN 1 : ACCUEIL MULTI-SALONS ISOLÉS
  // ==========================================================================
  if (screen === 'home') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8 flex items-center justify-center">
        <div className="w-full max-w-3xl space-y-6">
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[11px] font-black uppercase tracking-widest">
              <Landmark className="w-3.5 h-3.5" />
              Présidentielle Officielle 2027
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-amber-200 to-amber-500 bg-clip-text text-transparent">
              ÉLYSÉE 2027
            </h1>
            <p className="text-sm text-slate-400 max-w-xl mx-auto">
              Coups bas, finances publiques, presse étrangère et élections officielles des 11 et 25 avril 2027. Chaque salon est 100 % isolé.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-300 flex items-center justify-center">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-black text-white">Créer une partie</h2>
                <p className="text-xs text-slate-400">
                  Génère un code unique à 5 caractères et ouvre un salon indépendant pour vous et vos amis.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCreateRoom}
                className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition flex items-center justify-center gap-2"
              >
                Créer un salon isolé
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleJoinRoom}
              className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="w-11 h-11 rounded-2xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center">
                  <Users className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-black text-white">Rejoindre une partie</h2>
                <p className="text-xs text-slate-400">
                  Entrez le code à 5 caractères transmis par la personne qui a créé le salon.
                </p>
                <input
                  type="text"
                  maxLength={5}
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                  placeholder="EX: EL48Z"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-slate-700 text-center text-lg font-black tracking-[0.25em] text-amber-300 uppercase focus:outline-none focus:border-amber-400"
                />
                {joinError && <p className="text-xs text-rose-400 font-semibold">{joinError}</p>}
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs uppercase tracking-wider transition"
              >
                Rejoindre le salon
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // ÉCRAN 2 : CRÉATION DU CANDIDAT
  // ==========================================================================
  if (screen === 'create_candidate') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 flex items-center justify-center">
        <form
          onSubmit={handleCreatePlayerCandidate}
          className="w-full max-w-2xl rounded-3xl bg-slate-900 border border-slate-800 p-5 sm:p-7 space-y-5 shadow-2xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div>
              <p className="text-[11px] font-black uppercase tracking-widest text-amber-400">
                Salon isolé : {roomCode}
              </p>
              <h2 className="text-xl font-black text-white">Créer votre candidat</h2>
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-bold text-slate-200 hover:bg-slate-700"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedCode ? 'Copié !' : 'Copier le code'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
              <CandidateAvatar candidate={{ name: candName || 'C', photoUrl: candPhotoUrl }} size="lg" />
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-300">Portrait officiel (photo réelle)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="text-xs text-slate-400 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-800 file:text-slate-200 file:font-bold"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-300 mb-1">Nom complet *</label>
              <input
                type="text"
                required
                value={candName}
                onChange={(e) => setCandName(e.target.value)}
                placeholder="Ex. : Camille Laurent"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Genre</label>
              <select
                value={candGender}
                onChange={(e) => setCandGender(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
              >
                <option value="Homme">Homme</option>
                <option value="Femme">Femme</option>
                <option value="Non-binaire / Neutre">Non-binaire / Neutre</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Âge ({candAge} ans)</label>
              <input
                type="range"
                min={18}
                max={85}
                value={candAge}
                onChange={(e) => setCandAge(Number(e.target.value))}
                className="w-full accent-amber-500 mt-2"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Ancienneté politique ({candSeniority}/5 — {SENIORITY_LABELS[candSeniority]})
              </label>
              <input
                type="range"
                min={1}
                max={5}
                value={candSeniority}
                onChange={(e) => setCandSeniority(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Richesse personnelle</label>
              <select
                value={candWealth}
                onChange={(e) => setCandWealth(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
              >
                {Object.keys(WEALTH_PRESETS).map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-300">Profil & expérience (max 140 car.)</label>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-500">{candBio.length}/140</span>
                <button
                  type="button"
                  onClick={() => setCandBio(generateSampleBio(candGender, candAge, candSeniority))}
                  className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
                >
                  Générer une bio
                </button>
              </div>
            </div>
            <input
              type="text"
              maxLength={140}
              value={candBio}
              onChange={(e) => setCandBio(e.target.value)}
              placeholder="Origine et parcours en une phrase..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
            />
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                Mon Programme (1 ligne + 3 axes)
              </span>
              <button
                type="button"
                onClick={() => {
                  const p = generateSampleProgram(candSeniority);
                  setCandProgramSummary(p.programSummary);
                  setCandAxe1(p.programPillars[0]);
                  setCandAxe2(p.programPillars[1]);
                  setCandAxe3(p.programPillars[2]);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-[10px] font-bold"
              >
                <Sparkles className="w-3 h-3" />
                Générer un programme
              </button>
            </div>
            <input
              type="text"
              maxLength={120}
              value={candProgramSummary}
              onChange={(e) => setCandProgramSummary(e.target.value)}
              placeholder="Idée générale de votre programme en 1 ligne..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
            />
            <input
              type="text"
              value={candAxe1}
              onChange={(e) => setCandAxe1(e.target.value)}
              placeholder="Axe 1..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
            />
            <input
              type="text"
              value={candAxe2}
              onChange={(e) => setCandAxe2(e.target.value)}
              placeholder="Axe 2..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
            />
            <input
              type="text"
              value={candAxe3}
              onChange={(e) => setCandAxe3(e.target.value)}
              placeholder="Axe 3..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition"
          >
            Entrer dans le salon en tant que Prétendant
          </button>
        </form>
      </div>
    );
  }

  // ==========================================================================
  // ÉCRAN 3 : INTERFACE PRINCIPALE DU JEU
  // ==========================================================================
  const liveEval = actionText
    ? evaluateActionResistance(currentCandidate, actionText, actionCategory, roomData?.finances || { deficit: 5.4 })
    : null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16">
      {/* HEADER COMPACT */}
      <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur border-b border-slate-800 px-3 sm:px-6 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black">
              27
            </div>
            <div>
              <p className="text-xs font-black tracking-wider uppercase text-white">Élysée 2027</p>
              <p className="text-[11px] text-amber-300 font-bold">
                Salon {roomCode} • Tour {roomData?.turn || 1}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-bold">
              Déficit : <span className="text-amber-300">{roomData?.finances?.deficit ?? 5.4}% PIB</span>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-bold">
              Indécis : <span className="text-indigo-300">{roomData?.undecidedPct ?? 26}%</span>
            </span>
            <button
              type="button"
              onClick={handleCopyCode}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold inline-flex items-center gap-1"
            >
              {copiedCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              {roomCode}
            </button>
            <button
              type="button"
              onClick={() => setScreen('home')}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
              title="Quitter le salon"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* FRISE CALENDRIER OFFICIEL 2027 */}
        <div className="max-w-6xl mx-auto mt-2.5 flex items-center gap-2 overflow-x-auto pb-1">
          {OFFICIAL_MILESTONES.map((m) => (
            <span
              key={m.id}
              className="shrink-0 text-[10px] px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-300 font-semibold"
            >
              {m.label}
            </span>
          ))}
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-3 sm:p-6 space-y-5">
        {/* BANDEAU DÉCLARATION OBLIGATOIRE */}
        {currentCandidate && !currentCandidate.hasDeclared && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/20 to-indigo-600/20 border border-amber-400/50 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Megaphone className="w-4 h-4" />
                Première action obligatoire : vous déclarer candidat
              </p>
              <p className="text-xs text-slate-200 mt-0.5">
                Vous êtes encore « Prétendant ». Officialisez votre candidature pour débloquer les actions de campagne.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowDeclareModal(true)}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider"
            >
              Se déclarer candidat à l’Élysée
            </button>
          </div>
        )}

        {/* ONGLETS */}
        <nav className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'profil', label: 'Profil & Tendances', icon: UserCheck },
            { id: 'indicateurs', label: 'Indicateurs', icon: BarChart3 },
            { id: 'actions', label: 'Actions', icon: Megaphone },
            { id: 'presse', label: 'Revue de Presse', icon: Newspaper },
            {
              id: 'crypte',
              label: `Canal Crypté${roomData?.crypticOffers?.length ? ` (${roomData.crypticOffers.length})` : ''}`,
              icon: EyeOff,
            },
            { id: 'ralliements', label: 'Ralliements', icon: Handshake },
            { id: 'candidats', label: 'Candidats & Scrutin', icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  active
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* TAB 1 : PROFIL & TENDANCES */}
        {activeTab === 'profil' && currentCandidate && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex items-start gap-4">
                <CandidateAvatar candidate={currentCandidate} size="lg" />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-black text-white">{currentCandidate.name}</h2>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold">
                      {currentCandidate.hasDeclared ? 'Candidat officiel' : 'Prétendant'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {currentCandidate.gender} • {currentCandidate.age} ans • {SENIORITY_LABELS[currentCandidate.seniority]} •{' '}
                    {currentCandidate.wealth}
                  </p>
                  <p className="text-xs text-slate-200">{currentCandidate.bio}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
                <p className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                  Projet Présidentiel
                </p>
                <p className="text-sm font-bold text-white">« {currentCandidate.programSummary} »</p>
                <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4">
                  {(currentCandidate.programPillars || []).map((p, idx) => (
                    <li key={idx}>{p}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-5 rounded-3xl bg-gradient-to-br from-indigo-950/80 to-slate-900 border border-indigo-500/30 space-y-3">
              <p className="text-[11px] font-black uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Bulletin IA du Strategist
              </p>
              <p className="text-xs text-slate-200 leading-relaxed">
                Dynamique actuelle portée à <strong className="text-amber-300">{currentCandidate.poll}%</strong> d’intentions de vote.
                Votre profil « {SENIORITY_LABELS[currentCandidate.seniority]} » vous donne un réseau solide ({currentCandidate.network}/100),
                mais restez vigilant sur vos casseroles ({currentCandidate.casseroles}/100) et sur le bloc des{' '}
                <strong>{roomData?.undecidedPct}% d’indécis</strong>.
              </p>
              <div className="flex flex-wrap gap-1.5">
                <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                  Réseau {currentCandidate.network >= 60 ? 'Influent' : 'En construction'}
                </span>
                <span className="text-[10px] px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 font-bold">
                  Déficit {roomData?.finances?.deficit}%
                </span>
                <span className="text-[10px] px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 font-bold">
                  Chaleur {currentCandidate.heat}%
                </span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2 : INDICATEURS COMPLETS */}
        {activeTab === 'indicateurs' && currentCandidate && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Intention de vote', value: `${currentCandidate.poll}%`, color: 'text-amber-300' },
              { label: 'Électorat Indécis', value: `${roomData?.undecidedPct ?? 26}%`, color: 'text-indigo-300' },
              { label: 'Trésorerie officielle', value: `${currentCandidate.treasury} k€`, color: 'text-emerald-300' },
              { label: 'Caisse noire', value: `${currentCandidate.blackCash} k€`, color: 'text-rose-300' },
              { label: 'Chaleur judiciaire', value: `${currentCandidate.heat}%`, color: 'text-rose-400' },
              { label: 'Casseroles / Passif', value: `${currentCandidate.casseroles}/100`, color: 'text-amber-400' },
              { label: 'Réseau / Presse', value: `${currentCandidate.network}/100`, color: 'text-sky-300' },
              { label: 'Crédibilité Inter.', value: `${currentCandidate.internationalCredibility}%`, color: 'text-emerald-300' },
              { label: 'Déficit public', value: `${roomData?.finances?.deficit ?? 5.4}% PIB`, color: 'text-amber-300' },
              { label: 'Dette publique', value: `${roomData?.finances?.debt ?? 113.0}% PIB`, color: 'text-rose-300' },
              { label: 'Note souveraine', value: roomData?.finances?.rating || 'AA-', color: 'text-white' },
              { label: 'Taux OAT 10 ans', value: `${roomData?.finances?.oat10y ?? 3.15}%`, color: 'text-amber-200' },
            ].map((item) => (
              <div key={item.label} className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{item.label}</p>
                <p className={`text-xl font-black mt-1 ${item.color}`}>{item.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3 : ACTIONS */}
        {activeTab === 'actions' && currentCandidate && (
          <div className="space-y-4">
            {!currentCandidate.hasDeclared ? (
              <div className="p-6 rounded-2xl bg-slate-900 border border-amber-500/30 text-center space-y-3">
                <Lock className="w-8 h-8 text-amber-400 mx-auto" />
                <p className="text-sm font-bold text-white">Actions verrouillées tant que vous n’êtes pas déclaré candidat.</p>
                <button
                  type="button"
                  onClick={() => setShowDeclareModal(true)}
                  className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-black text-xs uppercase"
                >
                  Me déclarer maintenant
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {QUICK_ACTIONS.map((qa) => {
                    const ev = evaluateActionResistance(currentCandidate, qa.text, qa.category, roomData?.finances);
                    return (
                      <button
                        key={qa.id}
                        type="button"
                        disabled={isResolving}
                        onClick={() => handlePrepareAction(qa.text, qa.category)}
                        className="text-left p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-400/60 transition space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-bold">
                            {qa.category}
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                              ev.level === 'Critique' || ev.level === 'Élevé'
                                ? 'bg-rose-500/20 text-rose-300'
                                : 'bg-emerald-500/20 text-emerald-300'
                            }`}
                          >
                            Risque {ev.level} ({ev.failChance}%)
                          </span>
                        </div>
                        <p className="text-sm font-black text-white">{qa.label}</p>
                        <p className="text-[11px] text-slate-400">{qa.text}</p>
                        <p className="text-[10px] font-bold text-indigo-300">Budget : {ev.budget.label}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                  <p className="text-xs font-black uppercase tracking-wider text-amber-300">Action libre</p>
                  <textarea
                    rows={3}
                    value={actionText}
                    onChange={(e) => setActionText(e.target.value)}
                    placeholder="Décrivez votre coup politique, proposition de réforme ou offensive médiatique..."
                    className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                  {liveEval && (
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] space-y-1">
                      <p className="font-bold text-amber-300">
                        Risque {liveEval.level} ({liveEval.failChance}% d’échec / {liveEval.leakChance}% fuite presse) • Budget :{' '}
                        {liveEval.budget.label}
                      </p>
                      <p className="text-slate-400">Résistances : {liveEval.resistances.join(', ')}</p>
                      <p className="text-slate-400">Ligne politique : {liveEval.contradictions.join(' ')}</p>
                    </div>
                  )}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={!actionText.trim() || isResolving}
                      onClick={() => handlePrepareAction(actionText.trim(), actionCategory)}
                      className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider"
                    >
                      {isResolving ? 'Résolution IA...' : 'Lancer cette action'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 4 : REVUE DE PRESSE & DÉPÊCHE */}
        {activeTab === 'presse' && (
          <div className="space-y-5">
            <div className="space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-amber-300">Dépêche du lendemain</h3>
              {(roomData?.dispatches || []).map((d) => (
                <article key={d.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                  {d.scandalAlert && (
                    <div className="px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-400/50 text-rose-200 text-xs font-black">
                      🚨 {d.scandalAlert}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-black text-white">{d.title}</h4>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">
                      {d.date} • {d.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-200">{d.summary}</p>
                  <p className="text-[11px] text-sky-300">
                    <strong>Diplomatie :</strong> {d.diplomacy}
                  </p>
                  <p className="text-[11px] text-amber-300">
                    <strong>Marchés & Bruxelles :</strong> {d.markets}
                  </p>
                </article>
              ))}
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-indigo-300">
                La Presse Étrangère & Nationale
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(roomData?.pressHeadlines || []).map((h, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-amber-300">{h.paper}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">{h.region}</span>
                    </div>
                    <p className="text-sm font-bold text-white">{h.title}</p>
                    {h.quote && <p className="text-[11px] italic text-indigo-300">{h.quote}</p>}
                    <p className="text-xs text-slate-400">{h.snippet}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5 : CANAL CRYPTÉ */}
        {activeTab === 'crypte' && (
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-rose-300">
              Offres occultes & Pots-de-vin
            </h3>
            {(!roomData?.crypticOffers || roomData.crypticOffers.length === 0) ? (
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-400 text-center">
                Aucune offre occulte en attente pour le moment. Continuez la campagne…
              </div>
            ) : (
              roomData.crypticOffers.map((offer) => (
                <div key={offer.id} className="p-4 rounded-2xl bg-slate-900 border border-rose-500/40 space-y-2">
                  <p className="text-xs font-black text-rose-300">{offer.sender}</p>
                  <p className="text-sm font-bold text-white">{offer.title}</p>
                  <p className="text-xs text-slate-300">{offer.description}</p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => handleResolveCrypticOffer(offer, 'accept_discreet')}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-[11px] font-black"
                    >
                      Accepter Discret ({offer.costBlackCash + 20} k€)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveCrypticOffer(offer, 'accept_standard')}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-black"
                    >
                      Accepter Standard ({offer.costBlackCash} k€)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveCrypticOffer(offer, 'denounce')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-black"
                    >
                      Dénoncer à la presse
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveCrypticOffer(offer, 'refuse')}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-bold"
                    >
                      Refuser
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 6 : RALLIEMENTS */}
        {activeTab === 'ralliements' && (
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-amber-300">
              Accords secrets de retrait & ralliement
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {officialCandidates
                .filter((c) => c.id !== currentCandidate?.id && !c.withdrawn)
                .map((c) => (
                  <div key={c.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <CandidateAvatar candidate={c} size="sm" />
                      <div>
                        <p className="text-sm font-bold text-white">{c.name}</p>
                        <p className="text-[11px] text-amber-300">{c.poll}% d’intentions de vote</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={currentCandidate?.withdrawn}
                      onClick={() => handleWithdrawAndEndorse(c)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold"
                    >
                      Me retirer & soutenir
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* TAB 7 : CANDIDATS & SCRUTIN OFFICIEL */}
        {activeTab === 'candidats' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-2xl bg-slate-900 border border-slate-800">
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Bot className="w-4 h-4" />
                  Course officielle ({officialCandidates.length} candidats)
                </p>
                <p className="text-[11px] text-slate-400">
                  Seuls les joueurs et les candidatures IA créées ici participent à l’élection. Aucun candidat réel de 2027.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateAICandidateModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Créer une candidature IA
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {officialCandidates.map((c) => (
                <div key={c.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <CandidateAvatar candidate={c} size="md" />
                    <div>
                      <p className="text-sm font-black text-white">
                        {c.name}{' '}
                        {c.isOfficialAICandidate && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300">IA</span>
                        )}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {c.withdrawn ? `Retiré — Soutient ${c.endorsing}` : c.hasDeclared ? 'Candidat officiel' : 'Prétendant'}
                      </p>
                    </div>
                  </div>
                  <span className="text-lg font-black text-amber-300">{c.poll}%</span>
                </div>
              ))}
            </div>

            {/* BOUTONS SOIRÉES ÉLECTORALES */}
            <div className="p-5 rounded-2xl bg-slate-900 border border-amber-500/40 space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                Soirées électorales officielles 2027
              </h3>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleRunElection(false)}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase"
                >
                  Lancer le 1er Tour (11 avril 2027)
                </button>
                {roomData?.phase === 'round1_results' && (
                  <button
                    type="button"
                    onClick={() => handleRunElection(true)}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs uppercase"
                  >
                    Lancer le 2nd Tour (25 avril 2027)
                  </button>
                )}
              </div>

              {roomData?.electionResults && (
                <div className="pt-3 space-y-2 border-t border-slate-800">
                  <p className="text-xs font-black text-emerald-300">
                    {roomData.phase === 'round2_results'
                      ? `PRÉSIDENT ÉLU : ${roomData.electionResults[0]?.name} (${roomData.electionResults[0]?.electionScore}%)`
                      : 'Résultats du 1er Tour (les 2 premiers sont qualifiés)'}
                  </p>
                  {roomData.electionResults.map((r, i) => (
                    <div key={r.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-950">
                      <span className="font-bold text-white">
                        {i + 1}. {r.name}
                      </span>
                      <span className="font-black text-amber-300">{r.electionScore}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* MODALE DÉCLARATION DE CANDIDATURE */}
      {showDeclareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-amber-500/40 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black uppercase text-amber-300">Choisir votre mise en scène</h3>
              <button type="button" onClick={() => setShowDeclareModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {DECLARATION_VENUES.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => handleDeclareCandidacy(v)}
                  className="w-full text-left p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-400 transition"
                >
                  <p className="text-xs font-black text-white">{v.label}</p>
                  <p className="text-[11px] text-amber-300">{v.bonus}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODALE CONFIRMATION RISQUE ÉLEVÉ */}
      {showRiskModal && pendingEvaluation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-rose-500/50 p-5 space-y-4">
            <div className="flex items-center gap-2 text-rose-400">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="text-sm font-black uppercase">Risque {pendingEvaluation.level} ({pendingEvaluation.failChance}% d’échec)</h3>
            </div>
            <p className="text-xs text-slate-300">
              Résistances prévues : <strong>{pendingEvaluation.resistances.join(', ')}</strong>.
            </p>
            <p className="text-xs text-amber-300">Impact budgétaire : {pendingEvaluation.budget.label}</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowRiskModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-200"
              >
                Revoir mon action
              </button>
              <button
                type="button"
                onClick={() => executeTurnAction(actionText, actionCategory, pendingEvaluation)}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-black text-white uppercase"
              >
                Lancer quand même
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODALE CRÉATION CANDIDATURE IA */}
      {showCreateAICandidateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreateOfficialAICandidate}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-slate-900 border border-amber-500/40 shadow-2xl p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Bot className="w-4 h-4" />
                  Nouvelle Candidature IA Officielle
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Ce concurrent IA entrera dans les sondages, les Unes de presse et le scrutin officiel.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateAICandidateModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Nom du candidat IA *</label>
                <input
                  type="text"
                  required
                  value={aiCandName}
                  onChange={(e) => setAiCandName(e.target.value)}
                  placeholder="Ex. : Hélène Vasseur"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Genre</label>
                <select
                  value={aiCandGender}
                  onChange={(e) => setAiCandGender(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                >
                  <option value="Homme">Homme</option>
                  <option value="Femme">Femme</option>
                  <option value="Non-binaire / Neutre">Non-binaire / Neutre</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Âge ({aiCandAge} ans)</label>
                <input
                  type="range"
                  min={18}
                  max={85}
                  value={aiCandAge}
                  onChange={(e) => setAiCandAge(Number(e.target.value))}
                  className="w-full accent-amber-500 mt-2"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateAICandidateModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-black uppercase"
              >
                Ajouter à la course
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
