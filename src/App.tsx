import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Menu,
  X,
} from 'lucide-react';
import { SecurityShield3D } from './components/SecurityShield3D';
import { SpotlightCard } from './components/SpotlightCard';

type FilterCategory = 'ALL' | 'LLM & AI' | 'CLOUD & FULL-STACK' | 'PYTHON & TOOLS';

interface ProjectItem {
  number: string;
  primaryCategory: string;
  filterCategories: Exclude<FilterCategory, 'ALL'>[];
  date: string;
  title: string;
  summary: string;
  bullets: string[];
  note?: {
    text: string;
    href: string;
  };
  previewImage?: {
    src: string;
    alt: string;
    caption: string;
  };
  stack: string[];
  repoUrl: string;
  liveDemoUrl?: string;
  videoDemoUrl?: string;
}

interface PipelineStep {
  step: string;
  stage: string;
  title: string;
  detail: string;
}

interface CapabilityRow {
  label: string;
  usage: string;
}

const PROFILE = {
  fullName: 'Mohammed Samiuddin',
  role: 'Generative AI Engineer Intern',
  specialty: 'LLM Applications & Security',
  location: 'Chennai, India',
  phone: '+91 76674 35776',
  phoneHref: 'tel:+917667435776',
  email: 'mohammedsamiuddin23705@gmail.com',
  githubUrl: 'https://github.com/sami-tech840',
  linkedinUrl: 'https://www.linkedin.com/in/mohammed-samiuddin-065261323/',
  resumeUrl: '/assets/aistudio/Mohammed_Samiuddin_Resume__1__720d7940.pdf',
};

const HERO_METRICS = [
  { value: '04', label: 'Public GitHub Repositories' },
  { value: '99', label: 'Labelled Synthetic Resumes Evaluated' },
  { value: '49', label: 'Adversarial Payloads Tested' },
  { value: '7.38', label: 'B.Tech ECE CGPA (Expected 2028)' },
];

const FEATURED_PIPELINE: PipelineStep[] = [
  {
    step: '01',
    stage: 'INPUT',
    title: 'PDF Extraction & Hygiene',
    detail:
      'Extracts volunteer intake notes from PDFs using pypdf, applying strict input-length caps and delimiter isolation before model ingress.',
  },
  {
    step: '02',
    stage: 'PROCESSING',
    title: 'Hardened Gemini 2.5 Flash',
    detail:
      'Passes input under an untrusted-data system instruction to defend against prompt injection while keeping the API key server-side in Streamlit secrets.',
  },
  {
    step: '03',
    stage: 'CORE LOGIC',
    title: 'Pydantic Schema Engine',
    detail:
      'Validates structured urgency and skill-match outputs against a Pydantic schema, falling back to "Manual Review Required" on invalid or failed responses.',
  },
  {
    step: '04',
    stage: 'OUTPUT',
    title: 'Triage Report & PyTest Eval',
    detail:
      'Generates structured NGO triage reports evaluated across 99 labelled synthetic resumes and 49 adversarial payloads, exporting accuracy, P95 latency, and block rate to JSON.',
  },
];

const FILTER_TABS: FilterCategory[] = [
  'ALL',
  'LLM & AI',
  'CLOUD & FULL-STACK',
  'PYTHON & TOOLS',
];

const PROJECTS: ProjectItem[] = [
  {
    number: '01',
    primaryCategory: 'LLM & SECURITY',
    filterCategories: ['LLM & AI'],
    date: '07 OCT 2026 – 21 OCT 2026',
    title: 'Volunteer-Intake Triage Prototype',
    summary:
      'Open-source NGO intake triage prototype that parses volunteer PDF notes into validated urgency and skill-match reports using Gemini 2.5 Flash.',
    bullets: [],
    note: {
      text: 'Full 4-stage pipeline breakdown shown above.',
      href: '#featured-architecture',
    },
    previewImage: {
      src: '/assets/aistudio/Screenshot_2026-10-20_082941_c5440bfa.png',
      alt: 'PyTest triage engine evaluation summary for ngo-impact-ai-poc showing 98.99% routing accuracy across 99 tested resumes and 79.59% adversarial block rate across 49 payloads in mock mode.',
      caption: 'PyTest evaluation summary (mock mode) · eval_results.json',
    },
    stack: ['PYTHON', 'STREAMLIT', 'GEMINI 2.5 FLASH', 'PYPDF', 'PYDANTIC', 'PYTEST'],
    repoUrl: 'https://github.com/sami-tech840/ngo-impact-ai-poc',
    liveDemoUrl: 'https://ngo-impact-ai-poc-tyoqhc83bkagcxg9tawavm.streamlit.app/',
  },
  {
    number: '02',
    primaryCategory: 'CLOUD & FULL-STACK',
    filterCategories: ['CLOUD & FULL-STACK'],
    date: 'TECHNICAL PROJECT',
    title: 'AI Reflection Journal App',
    summary:
      'Multi-user reflective journaling platform with chat, title generation, and JSON-mode mood analysis deployed on Cloud Run.',
    bullets: [
      'Proxies Gemini calls server-side via Express so API keys never reach the browser; credentials live in GCP Secret Manager.',
      'Enforces default-deny Firebase Firestore security rules scoped to authenticated user paths alongside 2 MB body, 50-turn, and 15,000-character input limits.',
      'Containerized as a multi-stage, non-root Docker image (dumb-init, health check) with validated mood scores rendered in Recharts.',
    ],
    stack: ['REACT 19', 'EXPRESS.JS', 'GCP CLOUD RUN', 'FIREBASE FIRESTORE', 'DOCKER', 'SECRET MANAGER'],
    repoUrl: 'https://github.com/sami-tech840/ai-reflection-journal-app',
    videoDemoUrl: 'https://youtu.be/N9l3m_9Jk5E',
  },
  {
    number: '03',
    primaryCategory: 'PYTHON & TOOLS',
    filterCategories: ['PYTHON & TOOLS'],
    date: 'TECHNICAL PROJECT',
    title: 'Auto-BOQ',
    summary:
      'Floorplan estimation prototype converting room polygons into an itemised INR bill of quantities with live pricing.',
    bullets: [
      'Computes room areas via the shoelace formula with adjustable pixel-to-feet calibration from uploaded layouts.',
      'Provides an editable rate card with live totals, openpyxl Excel export, and a WhatsApp-ready client quote.',
      'Demonstrated on preset sample layouts (automated room detection is not yet validated).',
    ],
    stack: ['PYTHON', 'STREAMLIT', 'PANDAS', 'OPENPYXL', 'PILLOW'],
    repoUrl: 'https://github.com/sami-tech840/auto-boq-meta-ai',
    liveDemoUrl: 'https://auto-boq-meta-ai-ctkcblwefwdvm7fbxr356z.streamlit.app/',
    videoDemoUrl: 'https://youtu.be/hMyRfUEgrIg',
  },
  {
    number: '04',
    primaryCategory: 'LLM & AGENTS',
    filterCategories: ['LLM & AI'],
    date: 'GOOGLE GEN AI HACKATHON',
    title: 'PathWise AI',
    summary:
      'Streamlit career assistant built on Gemini 2.5 Flash for Cohort 2 of the Google Gen AI Hackathon.',
    bullets: [
      'Combines resume PDF analysis (pypdf), learning roadmaps, internship recommendations, and a career-coach chat interface.',
      'Prototyped end to end under hackathon time constraints and deployed with a live demo.',
      'Manages API credentials strictly server-side through Streamlit secrets.',
    ],
    stack: ['PYTHON', 'STREAMLIT', 'GEMINI 2.5 FLASH', 'PYPDF'],
    repoUrl: 'https://github.com/sami-tech840/pathwise-ai',
    liveDemoUrl: 'https://pathwise-ai-aoprvapghqev5akrkdihbw.streamlit.app/',
  },
];

const EXPERIENCE = [
  {
    dateRange: '07 OCT 2026 – 21 OCT 2026',
    roleType: 'INTERNSHIP · REMOTE',
    title: 'Artificial Intelligence Intern',
    company: 'InAmigos Foundation',
    bullets: [
      'Built and open-sourced a volunteer-intake triage prototype for NGOs (Streamlit, Gemini 2.5 Flash, pypdf) that turns PDF intake notes into a triage report with urgency and skill match.',
      'Mitigated prompt injection with an input-length cap, delimiter isolation, and an untrusted-data system instruction; kept the API key server-side through Streamlit secrets.',
      'Wrote a PyTest evaluation harness with 99 labelled synthetic resumes and 49 adversarial payloads around a Pydantic-schema triage engine that falls back to "Manual Review Required" on invalid or failed output; reports routing accuracy, P95 latency, and block rate to JSON.',
      'Authored five AI-for-social-impact proposals for NGO operations, each with an implementation approach and expected benefit.',
    ],
    stack: ['GEMINI 2.5 FLASH', 'STREAMLIT', 'PYPDF', 'PYDANTIC', 'PYTEST', 'OWASP LLM TOP 10'],
    repoUrl: 'https://github.com/sami-tech840/ngo-impact-ai-poc',
    liveDemoUrl: 'https://ngo-impact-ai-poc-tyoqhc83bkagcxg9tawavm.streamlit.app/',
    certificateUrl:
      '/assets/aistudio/Mohammed_Samiuddin_Internship_Certificate__1__9418dff4.pdf',
  },
];

const EDUCATION = {
  dateRange: 'EXPECTED 2028',
  location: 'CHENNAI, INDIA',
  degree: 'Bachelor of Technology (B.Tech) in Electronics and Communication Engineering',
  institution: 'B.S. Abdur Rahman Crescent Institute of Science and Technology',
  cgpa: '7.38 / 10.0',
  coursework:
    'Data Structures & Algorithms · Object-Oriented Programming · Computer Networks · Digital Signal Processing',
};

const HONOURS = [
  {
    date: '27 NOV 2026',
    credentialId: 'ID: 2026H2S09GCGENAIAPACEC-P00004',
    title: 'Gen AI Elite Club — Certificate of Elite Recognition (Cohort 3)',
    issuer: 'Google Cloud & Hack2skill',
    detail:
      'Recognized as a Gen AI Elite Club Member for performance in the Google Cloud Gen AI Academy APAC Edition – Cohort 3.',
    certificateUrl:
      '/assets/aistudio/Google_Cloud_GenAI_Certificates_Combined_a3eb318b.pdf#page=1',
  },
  {
    date: '25 OCT 2026',
    credentialId: '07 OCT – 21 OCT 2026 · RRN 240051601145',
    title: 'Certificate of Internship — Artificial Intelligence',
    issuer: 'InAmigos Foundation',
    detail:
      'Acknowledges completion of the remote Artificial Intelligence Internship from 07 October 2026 to 21 October 2026 (Regd no. U85300CT2020NPL010641).',
    certificateUrl:
      '/assets/aistudio/Mohammed_Samiuddin_Internship_Certificate__1__9418dff4.pdf',
  },
  {
    date: '03 SEP 2026',
    credentialId: 'ID: 2026H2S09GCGENAIAPACC3-P00345',
    title: 'Google Cloud Gen AI Academy APAC 2026 — Cohort 3 Completion',
    issuer: 'Google Cloud & Hack2skill',
    detail:
      'Completed hands-on learning focused on accelerating AI with Cloud Run — building, deploying, and orchestrating intelligent agents on Google Cloud.',
    certificateUrl:
      '/assets/aistudio/Google_Cloud_GenAI_Certificates_Combined_a3eb318b.pdf#page=2',
  },
  {
    date: '31 AUG 2026',
    credentialId: 'ID: 2026H2S08GCGENAIAPACC2H-P01214',
    title: 'Google Cloud Gen AI Academy APAC 2026 — Cohort 2 Hackathon',
    issuer: 'Google Cloud & Hack2skill',
    detail:
      'Certificate of Participation for applying Generative AI and Google Cloud technologies to prototype PathWise AI during the Cohort 2 Hackathon.',
    certificateUrl:
      '/assets/aistudio/Google_Cloud_GenAI_Certificates_Combined_a3eb318b.pdf#page=3',
  },
];

const QUICK_FACTS = [
  { label: 'DEGREE', value: 'B.Tech ECE (Expected 2028)' },
  { label: 'OPEN SOURCE', value: '4 Public Repositories' },
  { label: 'LANGUAGES', value: 'Python, JS (ES6+), SQL, C++, C' },
  { label: 'FOCUS AREAS', value: 'LLM Security, Evals & Cloud' },
];

const CORE_DOMAIN_SKILLS: CapabilityRow[] = [
  {
    label: 'Gemini 2.5 Flash API & Prompt Engineering',
    usage: 'Powers intake triage, reflective chat, title generation, mood scoring, and career guidance workflows.',
  },
  {
    label: 'Structured Output (Pydantic / JSON Schema)',
    usage: 'Enforces predictable schemas with server-side validation and safe fallback states on malformed responses.',
  },
  {
    label: 'Prompt-Injection Mitigation (OWASP LLM Top 10)',
    usage: 'Applies length caps, delimiter isolation, untrusted-data system prompts, and server-side API proxies.',
  },
  {
    label: 'Evaluation Harnesses (PyTest)',
    usage: 'Benchmarks routing accuracy, P95 latency, and adversarial block rates across synthetic and hostile payloads.',
  },
  {
    label: 'PDF Text Extraction (pypdf)',
    usage: 'Parses volunteer intake notes and candidate resumes into clean text prior to constrained LLM processing.',
  },
  {
    label: 'Computer Science Core',
    usage: 'Data Structures & Algorithms, Object-Oriented Programming, and Computer Networks.',
  },
];

const INFRA_SKILLS: CapabilityRow[] = [
  {
    label: 'Python & JavaScript (ES6+)',
    usage: 'Primary languages for AI prototyping, evaluation scripts, Express API proxies, and React frontends.',
  },
  {
    label: 'React 19 & Express.js (Node.js)',
    usage: 'Builds authenticated web apps with server-side key isolation, request-size limits, and validated JSON routes.',
  },
  {
    label: 'Streamlit, Pandas, openpyxl & Pillow',
    usage: 'Ships rapid interactive prototypes, tabular BOQ calculations, spreadsheet exports, and floorplan calibration.',
  },
  {
    label: 'Firebase Firestore (Security Rules)',
    usage: 'Isolates multi-user records with default-deny rules bound to authenticated user paths.',
  },
  {
    label: 'Google Cloud (Cloud Run, Secret Manager)',
    usage: 'Hosts containerized services and AI agents with runtime secret injection outside source control.',
  },
  {
    label: 'Docker (Multi-stage, Non-root), Git & GitHub',
    usage: 'Packages minimal containers with dumb-init and health checks for reproducible deployments.',
  },
];

function sanitizeText(value: string, maxLength: number): string {
  // Strip CR/LF/null bytes to prevent mailto header injection while preserving readable message body newlines where allowed.
  return value.replace(/\0/g, '').trim().slice(0, maxLength);
}

function sanitizeHeaderField(value: string, maxLength: number): string {
  return value.replace(/[\r\n\0]+/g, ' ').trim().slice(0, maxLength);
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('ALL');
  const [activeSection, setActiveSection] = useState<string>('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<{
    src: string;
    alt: string;
    caption: string;
  } | null>(null);
  const [imageErrorMap, setImageErrorMap] = useState<Record<string, boolean>>({});
  const scrollProgressRef = React.useRef<HTMLDivElement | null>(null);

  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formSubject, setFormSubject] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [draftReadyUrl, setDraftReadyUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!lightboxImage) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxImage(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxImage]);

  useEffect(() => {
    let rafId = 0;

    const updateProgressAndActive = () => {
      rafId = 0;
      const doc = document.documentElement;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / scrollable));
      if (scrollProgressRef.current) {
        scrollProgressRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      if (window.scrollY < 160) {
        setActiveSection('');
      } else if (window.scrollY + window.innerHeight >= doc.scrollHeight - 40) {
        setActiveSection('contact');
      }
    };

    const handleScroll = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(updateProgressAndActive);
      }
    };

    updateProgressAndActive();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    const sectionIds = ['work', 'experience', 'about', 'contact'];
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const doc = document.documentElement;
        if (window.scrollY < 160) {
          setActiveSection('');
          return;
        }
        if (window.scrollY + window.innerHeight >= doc.scrollHeight - 40) {
          setActiveSection('contact');
          return;
        }
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: 0,
      },
    );

    for (const section of sections) {
      observer.observe(section);
    }

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      observer.disconnect();
    };
  }, []);

  const filterCounts = useMemo(() => {
    const counts: Record<FilterCategory, number> = {
      ALL: PROJECTS.length,
      'LLM & AI': 0,
      'CLOUD & FULL-STACK': 0,
      'PYTHON & TOOLS': 0,
    };
    for (const project of PROJECTS) {
      for (const cat of project.filterCategories) {
        counts[cat] += 1;
      }
    }
    return counts;
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'ALL') {
      return PROJECTS;
    }
    return PROJECTS.filter((project) => project.filterCategories.includes(activeFilter));
  }, [activeFilter]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = PROFILE.email;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopiedEmail(true);
      } finally {
        document.body.removeChild(textarea);
      }
    }
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleComposeEmail = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = sanitizeHeaderField(formName, 100);
    const cleanEmail = sanitizeHeaderField(formEmail, 150);
    const cleanSubject = sanitizeHeaderField(formSubject, 150);
    const cleanMessage = sanitizeText(formMessage, 2000);

    if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
      setFormError('Please fill in all four fields before composing your email.');
      setDraftReadyUrl(null);
      return;
    }

    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setFormError('Please enter a valid email address.');
      setDraftReadyUrl(null);
      return;
    }

    setFormError(null);
    const bodyText = `Name: ${cleanName}\nReply-To: ${cleanEmail}\n\n${cleanMessage}`;
    const mailtoUrl = `mailto:${PROFILE.email}?subject=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(bodyText)}`;
    setDraftReadyUrl(mailtoUrl);

    const anchor = document.createElement('a');
    anchor.href = mailtoUrl;
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  const navLinks = [
    { label: 'Work', href: '#work' },
    { label: 'Experience', href: '#experience' },
    { label: 'About', href: '#about' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F0]">
      {/* Sticky Top Navigation (3-zone contract) */}
      <header className="sticky top-0 z-40 border-b border-[#242429] bg-[#09090B]/90 backdrop-blur-md">
        <div
          ref={scrollProgressRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-[2px] w-full origin-left bg-[#f97316]"
          style={{ transform: 'scaleX(0)' }}
        />
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 md:px-10">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#top"
            className="whitespace-nowrap shrink-0 font-display text-base font-semibold tracking-tight text-[#F4F4F0] transition-colors hover:text-[#F59E0B] md:text-lg"
          >
            {PROFILE.fullName}
          </a>

          {/* Zone 2: Desktop navigation links */}
          <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
            {navLinks.map((link) => {
              const sectionId = link.href.slice(1);
              const isActive = activeSection === sectionId;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'true' : undefined}
                  className={`whitespace-nowrap shrink-0 text-sm transition-colors hover:text-[#F4F4F0] hover:underline hover:decoration-[#f97316] hover:underline-offset-8 ${
                    isActive
                      ? 'text-[#F4F4F0] underline decoration-[#f97316] underline-offset-8'
                      : 'text-[#A1A1AA]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action + mobile menu button */}
          <div className="flex shrink-0 items-center gap-3">
            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden whitespace-nowrap shrink-0 items-center gap-1.5 border border-[#34343C] px-3.5 py-2 font-mono text-xs font-medium tracking-wider text-[#F4F4F0] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] md:inline-flex"
            >
              <span>RESUME</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-10 w-10 items-center justify-center border border-[#242429] text-[#F4F4F0] transition-colors hover:border-[#F59E0B] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[#242429] bg-[#09090B] px-6 py-4 md:hidden"
          >
            <div className="flex flex-col divide-y divide-[#242429]">
              {navLinks.map((link) => {
                const sectionId = link.href.slice(1);
                const isActive = activeSection === sectionId;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`py-3 text-sm transition-colors hover:text-[#F4F4F0] ${
                      isActive ? 'text-[#f97316]' : 'text-[#A1A1AA]'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
              <a
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-1.5 py-3 font-mono text-xs tracking-wider text-[#F59E0B]"
              >
                <span>RESUME</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </nav>
        )}
      </header>

      <main id="top">
        {/* Hero Section */}
        <section className="border-b border-[#242429]">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-10 px-6 pb-16 pt-16 md:px-10 md:pb-20 md:pt-20 lg:grid-cols-12 lg:gap-12 lg:py-20">
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="font-mono text-xs tracking-wider text-[#F59E0B]">
                {PROFILE.location.toUpperCase()} · {PROFILE.role.toUpperCase()}
              </p>

              <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.3rem,4.6vw,4.15rem)] font-bold leading-[1.06] tracking-[-0.025em] text-[#F4F4F0]">
                Building reliable LLM applications &amp; secure AI pipelines.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#A1A1AA] md:text-lg">
                Third-year ECE undergraduate engineering Gemini 2.5 Flash systems with structured
                Pydantic outputs, OWASP LLM Top 10 defenses, PyTest evaluation harnesses, and
                containerized Google Cloud deployments.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
                <a
                  href="#work"
                  className="inline-flex min-h-11 whitespace-nowrap shrink-0 items-center gap-2 bg-[#F59E0B] px-5 py-2.5 font-mono text-xs font-medium tracking-wider text-[#09090B] transition-colors hover:bg-[#FBBF24]"
                >
                  <span>SELECTED WORK</span>
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 whitespace-nowrap shrink-0 items-center gap-1.5 border-b border-transparent font-mono text-xs tracking-wider text-[#F4F4F0] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B]"
                >
                  <span>GITHUB</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 whitespace-nowrap shrink-0 items-center gap-1.5 border-b border-transparent font-mono text-xs tracking-wider text-[#F4F4F0] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B]"
                >
                  <span>LINKEDIN</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex min-h-11 whitespace-nowrap shrink-0 items-center gap-1.5 border-b border-transparent font-mono text-xs tracking-wider text-[#F4F4F0] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B]"
                >
                  <span>EMAIL</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <SecurityShield3D />
            </div>
          </div>

          {/* Full-width factual proof strip */}
          <div className="border-t border-[#242429]">
            <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-y divide-[#242429] md:grid-cols-4 md:divide-y-0">
              {HERO_METRICS.map((metric) => (
                <div key={metric.label} className="px-6 py-6 md:px-10">
                  <p className="font-mono text-2xl font-medium tabular-nums text-[#F4F4F0] md:text-3xl">
                    {metric.value}
                  </p>
                  <p className="mt-1.5 text-xs leading-snug text-[#8B8B94]">{metric.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 01 // Selected Work */}
        <section id="work" className="border-b border-[#242429] py-20 md:py-28">
          <div className="mx-auto max-w-6xl px-6 md:px-10">
            <div className="flex flex-col gap-3">
              <p className="font-mono text-xs tracking-wider text-[#F59E0B]">
                01 // SELECTED WORK
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#F4F4F0] md:text-4xl">
                Featured architecture &amp; applied projects.
              </h2>
            </div>

            {/* Featured System Architecture Card */}
            <SpotlightCard
              id="featured-architecture"
              className="mt-12 border border-[#242429] bg-[#111114]"
            >
              <div className="relative z-10 flex flex-col justify-between gap-6 p-6 md:flex-row md:items-start md:p-8">
                <div className="max-w-2xl">
                  <p className="font-mono text-xs tracking-wider text-[#8B8B94]">
                    FEATURED ARCHITECTURE · LLM &amp; SECURITY · 07 OCT 2026 – 21 OCT 2026
                  </p>
                  <h3 className="mt-2.5 font-display text-2xl font-semibold tracking-tight text-[#F4F4F0] md:text-[1.75rem]">
                    Volunteer-Intake Triage Pipeline
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] md:text-[0.95rem]">
                    Open-source NGO intake triage engine built at InAmigos Foundation, pairing
                    untrusted-input isolation with deterministic Pydantic fallback handling and an
                    automated adversarial PyTest harness.
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-4">
                  <a
                    href="https://github.com/sami-tech840/ngo-impact-ai-poc"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 whitespace-nowrap shrink-0 items-center gap-1.5 border border-[#34343C] px-4 py-2 font-mono text-xs tracking-wider text-[#F4F4F0] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B]"
                  >
                    <span>INSPECT SOURCE</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href="https://ngo-impact-ai-poc-tyoqhc83bkagcxg9tawavm.streamlit.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 whitespace-nowrap shrink-0 items-center gap-1.5 border-b border-[#F59E0B] py-1 font-mono text-xs tracking-wider text-[#F59E0B] transition-colors hover:text-[#FBBF24]"
                  >
                    <span>LIVE DEMO</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Subtle animated horizontal amber flow seam */}
              <div className="relative h-px w-full overflow-hidden bg-[#242429]" aria-hidden="true">
                <div className="pipeline-pulse-beam absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-[#f97316] to-transparent" />
              </div>

              {/* 4-step pipeline breakdown */}
              <div className="relative z-10 grid grid-cols-1 divide-y divide-[#242429] md:grid-cols-2 md:divide-x md:divide-y-0 lg:grid-cols-4">
                {FEATURED_PIPELINE.map((item, idx) => (
                  <div
                    key={item.step}
                    className={`flex flex-col p-6 md:p-7 ${
                      idx >= 2 ? 'md:border-t md:border-[#242429] lg:border-t-0' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-medium tabular-nums tracking-wider text-[#F59E0B]">
                        {item.step} {item.stage}
                      </span>
                      {idx < FEATURED_PIPELINE.length - 1 && (
                        <div className="relative hidden flex-1 items-center lg:flex" aria-hidden="true">
                          <div className="relative h-px w-full overflow-hidden bg-[#242429]">
                            <div
                              className="pipeline-pulse-beam absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#f97316] to-transparent"
                              style={{ animationDelay: `${idx * 0.45}s` }}
                            />
                          </div>
                          <ArrowRight className="ml-1 h-3.5 w-3.5 shrink-0 text-[#f97316]/75" />
                        </div>
                      )}
                    </div>
                    <h4 className="mt-4 font-display text-base font-semibold text-[#F4F4F0]">
                      {item.title}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{item.detail}</p>
                  </div>
                ))}
              </div>
            </SpotlightCard>

            {/* Filterable Project Grid Controls */}
            <div className="mt-16 flex flex-col justify-between gap-4 border-b border-[#242429] pb-5 md:flex-row md:items-center">
              <p className="font-mono text-xs tracking-wider text-[#8B8B94]">
                PROJECT INDEX ({filteredProjects.length.toString().padStart(2, '0')} SHOWN)
              </p>

              <div
                role="tablist"
                aria-label="Filter projects by category"
                className="flex flex-wrap items-center gap-2"
              >
                {FILTER_TABS.map((category) => {
                  const isActive = activeFilter === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveFilter(category)}
                      className={`min-h-10 whitespace-nowrap shrink-0 px-3.5 py-2 font-mono text-xs tracking-wider transition-colors ${
                        isActive
                          ? 'bg-[#F59E0B] font-medium text-[#09090B]'
                          : 'border border-[#242429] text-[#A1A1AA] hover:border-[#34343C] hover:text-[#F4F4F0]'
                      }`}
                    >
                      {category} ({filterCounts[category]})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Project Grid */}
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {filteredProjects.map((project) => (
                <SpotlightCard
                  key={project.number}
                  className="flex h-full flex-col border border-[#242429] bg-[#111114] p-6 transition-colors hover:border-[#34343C] md:p-8"
                >
                  <div className="relative z-10 flex h-full flex-col">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs tracking-wider text-[#8B8B94]">
                    <span className="tabular-nums text-[#F59E0B]">{project.number}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.primaryCategory}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.date}</span>
                  </div>

                  <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-[#F4F4F0] md:text-2xl">
                    {project.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">{project.summary}</p>

                  {project.note && (
                    <p className="mt-3 font-mono text-xs tracking-wide text-[#8B8B94]">
                      <a
                        href={project.note.href}
                        className="border-b border-[#34343C] pb-0.5 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B]"
                      >
                        {project.note.text}
                      </a>
                    </p>
                  )}

                  {project.previewImage && (
                    <div className="mt-5">
                      {imageErrorMap[project.previewImage.src] ? (
                        <div className="flex aspect-[16/9] items-center justify-center border border-[#242429] bg-[#09090B] px-4 text-center font-mono text-xs text-[#8B8B94]">
                          {project.previewImage.caption}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setLightboxImage(project.previewImage!)}
                          aria-label={`Expand screenshot: ${project.previewImage.caption}`}
                          className="group block w-full overflow-hidden border border-[#242429] bg-[#09090B] text-left transition-colors hover:border-[#F59E0B]"
                        >
                          <img
                            src={project.previewImage.src}
                            alt={project.previewImage.alt}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setImageErrorMap((prev) => ({
                                ...prev,
                                [project.previewImage!.src]: true,
                              }))
                            }
                            className="block w-full object-contain transition-transform duration-200 group-hover:scale-[1.01]"
                          />
                        </button>
                      )}
                      <p className="mt-2 font-mono text-[11px] tracking-wider text-[#8B8B94]">
                        {project.previewImage.caption}
                      </p>
                    </div>
                  )}

                  {project.bullets.length > 0 && (
                    <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-[#A1A1AA]">
                      {project.bullets.map((bullet) => (
                        <li key={bullet} className="flex gap-3">
                          <span className="mt-2 h-1 w-1 shrink-0 bg-[#F59E0B]" aria-hidden="true" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-auto pt-7">
                    <p className="border-t border-[#242429] pt-5 font-mono text-[11px] leading-relaxed tracking-wider text-[#8B8B94]">
                      {project.stack.join(' · ')}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center gap-5">
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 whitespace-nowrap shrink-0 items-center gap-1.5 font-mono text-xs tracking-wider text-[#F4F4F0] transition-colors hover:text-[#F59E0B]"
                      >
                        <span>REPOSITORY</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>

                      {project.liveDemoUrl && (
                        <a
                          href={project.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-9 whitespace-nowrap shrink-0 items-center gap-1.5 font-mono text-xs tracking-wider text-[#F59E0B] transition-colors hover:text-[#FBBF24]"
                        >
                          <span>LIVE DEMO</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}

                      {project.videoDemoUrl && (
                        <a
                          href={project.videoDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-9 whitespace-nowrap shrink-0 items-center gap-1.5 font-mono text-xs tracking-wider text-[#F59E0B] transition-colors hover:text-[#FBBF24]"
                        >
                          <span>VIDEO DEMO</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                  </div>
                </SpotlightCard>
              ))}
            </div>
          </div>
        </section>

        {/* Section 02 // Background (Experience, Education & Honours) */}
        <section id="experience" className="border-b border-[#242429] py-20 md:py-28">
          <div className="mx-auto max-w-6xl px-6 md:px-10">
            <p className="font-mono text-xs tracking-wider text-[#F59E0B]">02 // BACKGROUND</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F4F4F0] md:text-4xl">
              Experience, education &amp; honours.
            </h2>

            {/* Experience Entries */}
            <div className="mt-14">
              <h3 className="border-b border-[#242429] pb-3 font-mono text-xs tracking-wider text-[#8B8B94]">
                WORK EXPERIENCE
              </h3>

              <div className="divide-y divide-[#242429]">
                {EXPERIENCE.map((item) => (
                  <div
                    key={item.company}
                    className="grid grid-cols-1 gap-6 py-8 md:grid-cols-12 md:gap-10"
                  >
                    <div className="md:col-span-4">
                      <p className="font-mono text-xs tabular-nums tracking-wider text-[#F4F4F0]">
                        {item.dateRange}
                      </p>
                      <p className="mt-1.5 font-mono text-xs tracking-wider text-[#8B8B94]">
                        {item.roleType}
                      </p>
                    </div>

                    <div className="md:col-span-8">
                      <h4 className="font-display text-xl font-semibold text-[#F4F4F0]">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-sm font-medium text-[#F59E0B]">{item.company}</p>

                      <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-[#A1A1AA]">
                        {item.bullets.map((bullet) => (
                          <li key={bullet} className="flex gap-3">
                            <span
                              className="mt-2 h-1 w-1 shrink-0 bg-[#F59E0B]"
                              aria-hidden="true"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>

                      <p className="mt-6 font-mono text-[11px] leading-relaxed tracking-wider text-[#8B8B94]">
                        {item.stack.join(' · ')}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-5">
                        <a
                          href={item.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-9 whitespace-nowrap shrink-0 items-center gap-1.5 font-mono text-xs tracking-wider text-[#F4F4F0] transition-colors hover:text-[#F59E0B]"
                        >
                          <span>OPEN-SOURCE REPO</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                        <a
                          href={item.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-9 whitespace-nowrap shrink-0 items-center gap-1.5 font-mono text-xs tracking-wider text-[#F59E0B] transition-colors hover:text-[#FBBF24]"
                        >
                          <span>LIVE DEMO</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                        <a
                          href={item.certificateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-9 whitespace-nowrap shrink-0 items-center gap-1.5 font-mono text-xs tracking-wider text-[#A1A1AA] transition-colors hover:text-[#F4F4F0]"
                        >
                          <span>CERTIFICATE</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Education Entry */}
            <div className="mt-14">
              <h3 className="border-b border-[#242429] pb-3 font-mono text-xs tracking-wider text-[#8B8B94]">
                EDUCATION
              </h3>

              <div className="grid grid-cols-1 gap-6 border-b border-[#242429] py-8 md:grid-cols-12 md:gap-10">
                <div className="md:col-span-4">
                  <p className="font-mono text-xs tabular-nums tracking-wider text-[#F4F4F0]">
                    {EDUCATION.dateRange}
                  </p>
                  <p className="mt-1.5 font-mono text-xs tracking-wider text-[#8B8B94]">
                    {EDUCATION.location}
                  </p>
                </div>

                <div className="md:col-span-8">
                  <h4 className="font-display text-xl font-semibold text-[#F4F4F0]">
                    {EDUCATION.degree}
                  </h4>
                  <p className="mt-1 text-sm text-[#A1A1AA]">
                    {EDUCATION.institution} ·{' '}
                    <span className="font-mono tabular-nums text-[#F4F4F0]">
                      CGPA {EDUCATION.cgpa}
                    </span>
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[#8B8B94]">
                    <span className="font-mono text-xs tracking-wider text-[#A1A1AA]">
                      COURSEWORK:
                    </span>{' '}
                    {EDUCATION.coursework}
                  </p>
                </div>
              </div>
            </div>

            {/* Honours & Certifications */}
            <div className="mt-14">
              <h3 className="border-b border-[#242429] pb-3 font-mono text-xs tracking-wider text-[#8B8B94]">
                HONOURS &amp; CERTIFICATIONS
              </h3>

              <div className="divide-y divide-[#242429]">
                {HONOURS.map((item) => (
                  <div
                    key={item.credentialId}
                    className="grid grid-cols-1 gap-4 py-6 md:grid-cols-12 md:gap-10"
                  >
                    <div className="md:col-span-4">
                      <p className="font-mono text-xs tabular-nums tracking-wider text-[#F4F4F0]">
                        {item.date}
                      </p>
                      <p className="mt-1.5 font-mono text-[11px] tabular-nums tracking-normal text-[#8B8B94] lg:whitespace-nowrap">
                        {item.credentialId}
                      </p>
                    </div>
                    <div className="md:col-span-8">
                      <p className="font-display text-base font-semibold text-[#F4F4F0]">
                        {item.title}{' '}
                        <span className="font-sans text-sm font-normal text-[#8B8B94]">
                          — {item.issuer}
                        </span>
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">{item.detail}</p>
                      <div className="mt-3">
                        <a
                          href={item.certificateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-9 whitespace-nowrap shrink-0 items-center gap-1.5 font-mono text-xs tracking-wider text-[#F59E0B] transition-colors hover:text-[#FBBF24]"
                        >
                          <span>VIEW CERTIFICATE</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 03 // About & Stack */}
        <section id="about" className="border-b border-[#242429] py-20 md:py-28">
          <div className="mx-auto max-w-6xl px-6 md:px-10">
            <p className="font-mono text-xs tracking-wider text-[#F59E0B]">03 // ABOUT &amp; STACK</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F4F4F0] md:text-4xl">
              Practical engineering around probabilistic models.
            </h2>

            {/* Quick Facts Row */}
            <div className="mt-12 grid grid-cols-1 divide-y divide-[#242429] border border-[#242429] bg-[#111114] sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
              {QUICK_FACTS.map((fact) => (
                <div key={fact.label} className="p-6">
                  <p className="font-mono text-[11px] tracking-wider text-[#8B8B94]">{fact.label}</p>
                  <p className="mt-2 font-display text-base font-semibold text-[#F4F4F0]">
                    {fact.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Bio */}
            <p className="mt-10 max-w-3xl text-base leading-relaxed text-[#A1A1AA] md:text-[1.05rem]">
              I am a third-year Electronics and Communication Engineering undergraduate building
              LLM applications on the Gemini API with a focus on structured outputs, strict input
              validation, automated evaluation harnesses, and containerized Google Cloud
              deployment. Across a multi-user journaling app on Cloud Run, a Streamlit career
              assistant, and an open-source NGO volunteer-triage prototype, I prioritize keeping
              credentials server-side, failing safely on invalid model responses, and testing
              against adversarial inputs. I am currently seeking a Generative AI / AI Engineer
              internship.
            </p>

            {/* Two-column capability breakdown */}
            <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
              <div>
                <h3 className="border-b border-[#242429] pb-3 font-mono text-xs tracking-wider text-[#F59E0B]">
                  CORE DOMAIN SKILLS · GENAI &amp; SECURITY
                </h3>
                <dl className="divide-y divide-[#242429]">
                  {CORE_DOMAIN_SKILLS.map((skill) => (
                    <div key={skill.label} className="py-5">
                      <dt className="font-display text-base font-semibold text-[#F4F4F0]">
                        {skill.label}
                      </dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">
                        {skill.usage}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div>
                <h3 className="border-b border-[#242429] pb-3 font-mono text-xs tracking-wider text-[#F59E0B]">
                  LANGUAGES, TOOLS &amp; INFRASTRUCTURE
                </h3>
                <dl className="divide-y divide-[#242429]">
                  {INFRA_SKILLS.map((skill) => (
                    <div key={skill.label} className="py-5">
                      <dt className="font-display text-base font-semibold text-[#F4F4F0]">
                        {skill.label}
                      </dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">
                        {skill.usage}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* Section 04 // Contact */}
        <section id="contact" className="py-20 md:py-28">
          <div className="mx-auto max-w-6xl px-6 md:px-10">
            <p className="font-mono text-xs tracking-wider text-[#F59E0B]">04 // CONTACT</p>
            <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight text-[#F4F4F0] md:text-5xl">
              Let&apos;s build something reliable.
            </h2>

            <div className="mt-14 grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
              {/* Direct Contact Details */}
              <div className="lg:col-span-5">
                <p className="text-sm leading-relaxed text-[#A1A1AA] md:text-base">
                  Open to Generative AI and AI Engineer internship opportunities, open-source
                  collaborations, and conversations around LLM security and evaluation.
                </p>

                <dl className="mt-8 divide-y divide-[#242429] border-t border-b border-[#242429]">
                  <div className="py-5">
                    <dt className="font-mono text-[11px] tracking-wider text-[#8B8B94]">EMAIL</dt>
                    <dd className="mt-2 flex flex-wrap items-center justify-between gap-3">
                      <a
                        href={`mailto:${PROFILE.email}`}
                        className="break-all text-sm text-[#F4F4F0] transition-colors hover:text-[#F59E0B]"
                      >
                        {PROFILE.email}
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="inline-flex min-h-9 whitespace-nowrap shrink-0 items-center gap-1.5 border border-[#34343C] px-3 py-1.5 font-mono text-[11px] tracking-wider text-[#F4F4F0] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B]"
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
                            <span>COPIED</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>COPY</span>
                          </>
                        )}
                      </button>
                    </dd>
                  </div>

                  <div className="py-5">
                    <dt className="font-mono text-[11px] tracking-wider text-[#8B8B94]">PHONE</dt>
                    <dd className="mt-2">
                      <a
                        href={PROFILE.phoneHref}
                        className="font-mono text-sm tabular-nums text-[#F4F4F0] transition-colors hover:text-[#F59E0B]"
                      >
                        {PROFILE.phone}
                      </a>
                    </dd>
                  </div>

                  <div className="py-5">
                    <dt className="font-mono text-[11px] tracking-wider text-[#8B8B94]">LOCATION</dt>
                    <dd className="mt-2 text-sm text-[#F4F4F0]">{PROFILE.location}</dd>
                  </div>

                  <div className="py-5">
                    <dt className="font-mono text-[11px] tracking-wider text-[#8B8B94]">PROFILES</dt>
                    <dd className="mt-2 flex flex-wrap items-center gap-5">
                      <a
                        href={PROFILE.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex whitespace-nowrap shrink-0 items-center gap-1 font-mono text-xs tracking-wider text-[#F4F4F0] transition-colors hover:text-[#F59E0B]"
                      >
                        <span>GITHUB</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <a
                        href={PROFILE.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex whitespace-nowrap shrink-0 items-center gap-1 font-mono text-xs tracking-wider text-[#F4F4F0] transition-colors hover:text-[#F59E0B]"
                      >
                        <span>LINKEDIN</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <a
                        href={PROFILE.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex whitespace-nowrap shrink-0 items-center gap-1 font-mono text-xs tracking-wider text-[#F59E0B] transition-colors hover:text-[#FBBF24]"
                      >
                        <span>RESUME</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Contact Form */}
              <div className="lg:col-span-7">
                <form
                  onSubmit={handleComposeEmail}
                  noValidate
                  className="border border-[#242429] bg-[#111114] p-6 md:p-8"
                >
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block font-mono text-[11px] tracking-wider text-[#A1A1AA]"
                      >
                        NAME
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        maxLength={100}
                        autoComplete="name"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="Your name"
                        className="mt-2 min-h-11 w-full border border-[#242429] bg-[#09090B] px-3.5 py-2.5 text-sm text-[#F4F4F0] placeholder:text-[#6B6B73] transition-colors focus:border-[#F59E0B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block font-mono text-[11px] tracking-wider text-[#A1A1AA]"
                      >
                        EMAIL
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        maxLength={150}
                        autoComplete="email"
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-2 min-h-11 w-full border border-[#242429] bg-[#09090B] px-3.5 py-2.5 text-sm text-[#F4F4F0] placeholder:text-[#6B6B73] transition-colors focus:border-[#F59E0B] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-5">
                    <label
                      htmlFor="contact-subject"
                      className="block font-mono text-[11px] tracking-wider text-[#A1A1AA]"
                    >
                      SUBJECT
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      required
                      maxLength={150}
                      value={formSubject}
                      onChange={(e) => setFormSubject(e.target.value)}
                      placeholder="Internship opportunity / Project collaboration"
                      className="mt-2 min-h-11 w-full border border-[#242429] bg-[#09090B] px-3.5 py-2.5 text-sm text-[#F4F4F0] placeholder:text-[#6B6B73] transition-colors focus:border-[#F59E0B] focus:outline-none"
                    />
                  </div>

                  <div className="mt-5">
                    <label
                      htmlFor="contact-message"
                      className="block font-mono text-[11px] tracking-wider text-[#A1A1AA]"
                    >
                      MESSAGE
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      required
                      rows={5}
                      maxLength={2000}
                      value={formMessage}
                      onChange={(e) => setFormMessage(e.target.value)}
                      placeholder="Write a brief note about your team, role, or project."
                      className="mt-2 w-full resize-y border border-[#242429] bg-[#09090B] px-3.5 py-2.5 text-sm leading-relaxed text-[#F4F4F0] placeholder:text-[#6B6B73] transition-colors focus:border-[#F59E0B] focus:outline-none"
                    />
                  </div>

                  {formError && (
                    <p role="alert" className="mt-4 text-xs text-[#F59E0B]">
                      {formError}
                    </p>
                  )}

                  {draftReadyUrl && (
                    <p className="mt-4 text-xs leading-relaxed text-[#A1A1AA]">
                      Your email client should open with this draft. If it didn&apos;t,{' '}
                      <a
                        href={draftReadyUrl}
                        className="text-[#F59E0B] underline underline-offset-4 hover:text-[#FBBF24]"
                      >
                        click here to open the mailto link
                      </a>{' '}
                      directly.
                    </p>
                  )}

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <p className="font-mono text-[11px] text-[#8B8B94]">
                      Opens a pre-filled draft in your email app.
                    </p>
                    <button
                      type="submit"
                      className="inline-flex min-h-11 whitespace-nowrap shrink-0 items-center gap-2 bg-[#F59E0B] px-5 py-2.5 font-mono text-xs font-medium tracking-wider text-[#09090B] transition-colors hover:bg-[#FBBF24]"
                    >
                      <span>COMPOSE EMAIL</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#242429]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-6 py-8 font-mono text-xs text-[#8B8B94] sm:flex-row sm:items-center md:px-10">
          <p>
            {PROFILE.fullName} · {PROFILE.role} · {PROFILE.location}
          </p>
          <p>© 2026</p>
        </div>
      </footer>

      {/* Image Lightbox Modal */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.caption}
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/92 p-4 backdrop-blur-sm md:p-8"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-5xl border border-[#242429] bg-[#111114]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#242429] px-4 py-3 md:px-5">
              <p className="font-mono text-xs tracking-wider text-[#F4F4F0]">
                {lightboxImage.caption}
              </p>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Close image preview"
                className="inline-flex h-9 w-9 items-center justify-center border border-[#34343C] text-[#F4F4F0] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="bg-[#09090B] p-2 md:p-4">
              <img
                src={lightboxImage.src}
                alt={lightboxImage.alt}
                referrerPolicy="no-referrer"
                className="mx-auto block max-h-[78vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
