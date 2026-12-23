import * as THREE from 'three';

// Updated order: About -> Skills -> Projects -> Certificates -> Tech Lab -> AI -> Gaming -> Reading -> Writing -> Roadmap -> Contact
export const SECTION_ORDER = [
  'hero', 'about', 'skills', 'projects', 'certificates',
  'techlab', 'ai', 'gaming', 'reading', 'writing', 'roadmap', 'contact'
];

export const AI_NOTES = [
  'Study habit: Ask AI to explain why a packet check failed before jumping to conclusions.',
  'Documentation workflow: Turn rough troubleshooting steps into a clean, repeatable SOP.',
  'Code review: Use AI to brainstorm options, then verify every line and keep the final judgment human.',
  'Systems thinking: Connect hardware servicing (CSS NC II) with software & network fundamentals.'
];

export const CLI_LAB_HTML = `
  <p>Sample study &amp; troubleshooting commands practiced in <strong>Linux Mint CLI</strong> and <strong>Wireshark</strong>:</p>
  <div class="cli-terminal">
    <div><span class="cli-cmd">$ ip addr</span> <span class="cli-note"># verify local interface &amp; IP assignment</span></div>
    <div><span class="cli-cmd">$ ping -c 4 8.8.8.8</span> <span class="cli-note"># test ICMP reachability</span></div>
    <div><span class="cli-cmd">$ dig example.com</span> <span class="cli-note"># check DNS resolution before blaming firewall</span></div>
    <div><span class="cli-cmd">$ ls -la ~/notes/sop</span> <span class="cli-note"># review permissions &amp; documentation files</span></div>
    <div style="margin-top:0.5rem;"><span class="cli-cmd">Wireshark filters:</span> dns.qry.name || icmp.type == 8</div>
  </div>
`;

export const HIGHLIGHT_TARGETS = {
  hero: null,
  about: new THREE.Vector3(-1.92, 0.02, -0.96),
  skills: new THREE.Vector3(-1.33, 0.02, -1.54),
  projects: new THREE.Vector3(-1.65, 0.02, -1.78),
  certificates: new THREE.Vector3(-1.64, 0.02, -2.0),
  techlab: new THREE.Vector3(-3.45, 0.02, -0.05),
  ai: new THREE.Vector3(-0.78, 0.02, -1.86),
  gaming: new THREE.Vector3(-1.75, 0.02, 1.92),
  reading: new THREE.Vector3(3.05, 0.02, -0.3),
  writing: new THREE.Vector3(1.55, 0.02, -1.78),
  roadmap: new THREE.Vector3(0.18, 0.02, -2.1),
  contact: new THREE.Vector3(-0.42, 0.02, -1.36)
};

// Fill in empty strings when ready—empty fields stay hidden automatically!
const PROJECT_CASE_STUDIES = [
  {
    title: 'MPrint Order & Inventory Management System',
    meta: 'Capstone 1, 2026',
    problem: 'Moving a printing business from manual paper logs to a digital system.',
    role: 'Scoped requirements and workflows (Capstone 1, 2026).',
    tools: '',
    process: 'Documented order intake, job tracking, and stock updates to structure the digital workflow.',
    challenges: '',
    learned: '',
    outcome: '',
    link: '',
    screenshot: '' // e.g. './screenshots/mprint.png'
  },
  {
    title: 'AniLink',
    meta: 'Nov 2026',
    problem: "Aligning marketplace and delivery workflows for a rice farmers' marketplace and delivery app.",
    role: 'Co-developed the architecture paper and pitch (Nov 2026).',
    tools: 'TOGAF ADM',
    process: 'Structured business, application, and data layers using TOGAF ADM.',
    challenges: '',
    learned: '',
    outcome: '',
    link: '',
    screenshot: '' // e.g. './screenshots/anilink.png'
  },
  {
    title: "Tiya's Ledger",
    meta: 'Google Sheets',
    problem: 'Tracking store credit and inventory.',
    role: '',
    tools: 'Google Sheets',
    process: '',
    challenges: '',
    learned: '',
    outcome: '',
    link: 'https://raket.ph/midnightnymph',
    screenshot: '' // e.g. './screenshots/tiyas-ledger.png'
  }
];

function renderCaseStudiesHtml() {
  return `<ul class="card-list">${PROJECT_CASE_STUDIES.map((p) => {
    const rows = [
      ['Problem', p.problem],
      ['My role', p.role],
      ['Tools', p.tools],
      ['Process', p.process],
      ['Challenges', p.challenges],
      ['What I learned', p.learned],
      ['Outcome', p.outcome]
    ]
      .filter(([, val]) => val && val.trim() !== '')
      .map(([label, val]) => `<dt>${label}</dt><dd>${val}</dd>`)
      .join('');

    const linkHtml = p.link
      ? `<a class="card-link" href="${p.link}" target="_blank" rel="noopener noreferrer">View Project</a>`
      : '';
    const imgHtml = p.screenshot
      ? `<img class="case-screenshot" src="${p.screenshot}" alt="${p.title} screenshot" loading="lazy" />`
      : '';

    return `<li class="card-item">
      <div class="card-item-head"><strong>${p.title}</strong><span class="card-meta">${p.meta}</span></div>
      <details class="case-study">
        <summary>Open Case Study</summary>
        <dl class="case-grid">${rows}</dl>
        ${linkHtml}
        ${imgHtml}
      </details>
    </li>`;
  }).join('')}</ul>`;
}

// Add real verification URLs inside verifyUrl when ready; empty verifyUrl keeps the button hidden
const CERTIFICATES_LIST = [
  { title: 'Google Cybersecurity Certificate', meta: 'Dec 2026', note: '', verifyUrl: '' },
  { title: 'Cisco Introduction to Cybersecurity', meta: 'Dec 2026', note: '', verifyUrl: '' },
  {
    title: 'TESDA Computer Systems Servicing (CSS) NC II',
    meta: 'In progress, target early 2027',
    note: 'Currently preparing on the hardware and repair bench.',
    verifyUrl: ''
  }
];

function renderCertificatesHtml() {
  return `<ul class="card-list">${CERTIFICATES_LIST.map((c) => `
    <li class="card-item">
      <div class="card-item-head"><strong>${c.title}</strong><span class="card-meta">${c.meta}</span></div>
      ${c.note ? `<p>${c.note}</p>` : ''}
      ${c.verifyUrl ? `<a class="inline-action-btn" href="${c.verifyUrl}" target="_blank" rel="noopener noreferrer">Verify Certificate</a>` : ''}
    </li>`).join('')}</ul>`;
}

export const SECTION_DATA = {
  about: {
    badge: '01 // About',
    title: 'Mary Mae T. Tuhoy',
    html: `<p>I'm Mary Mae, a BS Information Systems student in Butuan City with a strong interest in cybersecurity and networking. I'm focusing on security basics, clear documentation, and practical troubleshooting, and I'm looking for an OJT placement in IT support, cybersecurity, or documentation.</p>
           <p>Outside of tech, I write fiction, read dystopian literature, and play story-driven games—always with brewed coffee beside me.</p>`
  },
  skills: {
    badge: '02 // Skills',
    title: 'Tools & Practice',
    extraAction: { label: '💻 Packet & CLI Notes', type: 'openCli' },
    html: `<div class="skills-groups">
             <div class="skill-group"><h3>Networking</h3><div class="skills-wrap"><span class="skill-tag">Wireshark</span><span class="skill-tag">DNS and ICMP packet analysis</span></div></div>
             <div class="skill-group"><h3>Operating Systems</h3><div class="skills-wrap"><span class="skill-tag">Linux Mint CLI basics</span></div></div>
             <div class="skill-group"><h3>Programming and Database</h3><div class="skills-wrap"><span class="skill-tag">PHP</span><span class="skill-tag">Laravel</span><span class="skill-tag">SQL</span></div></div>
             <div class="skill-group"><h3>Data</h3><div class="skills-wrap"><span class="skill-tag">Power BI</span><span class="skill-tag">Excel</span><span class="skill-tag">Google Sheets</span></div></div>
             <div class="skill-group"><h3>Documentation</h3><div class="skills-wrap"><span class="skill-tag">SOP writing</span></div></div>
             <div class="skill-group"><h3>Tools</h3><div class="skills-wrap"><span class="skill-tag">Git</span><span class="skill-tag">GitHub</span><span class="skill-tag">Canva</span></div></div>
           </div>`
  },
  projects: {
    badge: '03 // Projects',
    title: 'Case Studies',
    html: renderCaseStudiesHtml()
  },
  certificates: {
    badge: '04 // Certificates',
    title: 'Credentials & Training',
    html: renderCertificatesHtml()
  },
  techlab: {
    badge: '05 // Tech Lab',
    title: 'Servers, Soldering & TESDA CSS NC II',
    extraAction: { label: '💻 Sample CLI & Packet Lab', type: 'openCli' },
    html: `<p>My small server setup and electronics repair bench are where I practice hardware servicing, soldering, diagnostics, and Linux Mint CLI basics while working toward TESDA Computer Systems Servicing NC II (in progress, target early 2027).</p>`
  },
  ai: {
    badge: '06 // AI',
    title: 'Working With an AI Collaborator',
    extraAction: { label: '💬 Next AI Note', type: 'cycleAi' },
    html: `<p>The hologram projected above my desk represents how I work alongside AI tools: as a calm study and thinking partner.</p>
           <p>I use AI to bounce ideas around, untangle troubleshooting steps, structure documentation, and iterate on code—keeping my own judgment, facts, and voice at the center.</p>
           <div class="card-item" id="ai-note-box" style="margin-top:0.75rem;"><strong>Note:</strong> ${AI_NOTES[0]}</div>`
  },
  gaming: {
    badge: '07 // Gaming',
    title: 'Story-Driven Games',
    html: `<p>I unwind in my gaming corner with branching, story-driven games like <em>Detroit: Become Human</em>, drawn to thoughtful narratives and choices.</p>`
  },
  reading: {
    badge: '08 // Reading',
    title: 'Reading Nook & Bookshelves',
    html: `<p>On the softer half of my room, my reading nook and shelves hold <em>1984</em> and other dystopian and literary books—stories about memory, power, and privacy that also shape how I view technology.</p>`
  },
  writing: {
    badge: '09 // Writing',
    title: 'Creative Writing & Novels',
    html: `<p>I completed my novel <em>Ang Pagkatuyo ng mga Rosas</em> in July 2026 and share creative writing on Wattpad and AO3.</p>
           <div class="card-item" style="margin-top:0.6rem;">
             <strong>Ang Pagkatuyo ng mga Rosas (Completed Jul 2026)</strong>
             <p>Shared on Wattpad and AO3.</p>
           </div>`
  },
  roadmap: {
    badge: '10 // Roadmap',
    title: '2026 – Early 2027 Roadmap',
    html: `<p><strong>Dec 2026:</strong> Google Cybersecurity Certificate &amp; Cisco Introduction to Cybersecurity.</p>
           <p><strong>Early 2027 (Target):</strong> TESDA CSS NC II (in progress, target early 2027).</p>
           <p><strong>Next:</strong> OJT placement in IT support, cybersecurity, or documentation.</p>`
  },
  contact: {
    badge: '11 // Contact',
    title: 'Public Links',
    extraAction: { label: '📋 Copy Email', type: 'copyEmail' },
    html: `<ul class="card-list">
            <li class="card-item"><strong>GitHub:</strong> <a class="card-link" href="https://github.com/maryli-codes" target="_blank" rel="noopener noreferrer">https://github.com/maryli-codes</a></li>
            <li class="card-item"><strong>Email:</strong> <a class="card-link" href="mailto:yramaemstyles@gmail.com">yramaemstyles@gmail.com</a></li>
            <li class="card-item"><strong>Raket.ph:</strong> <a class="card-link" href="https://raket.ph/midnightnymph" target="_blank" rel="noopener noreferrer">https://raket.ph/midnightnymph</a></li>
           </ul>`
  }
};

export function getCamTargets(isMobile) {
  return {
    hero: {
      pos: isMobile ? new THREE.Vector3(0.4, 5.9, 10.6) : new THREE.Vector3(0.3, 4.9, 10.2),
      look: isMobile ? new THREE.Vector3(0.0, 0.25, -0.35) : new THREE.Vector3(-0.35, 0.72, -0.35)
    },
    about: {
      pos: isMobile ? new THREE.Vector3(0.25, 2.5, 1.95) : new THREE.Vector3(0.15, 2.15, 1.9),
      look: isMobile ? new THREE.Vector3(-1.65, 0.6, -1.15) : new THREE.Vector3(-2.35, 0.98, -1.15)
    },
    skills: {
      pos: isMobile ? new THREE.Vector3(-0.3, 2.3, 1.35) : new THREE.Vector3(-0.3, 1.95, 1.25),
      look: isMobile ? new THREE.Vector3(-1.45, 0.65, -1.65) : new THREE.Vector3(-2.1, 0.95, -1.65)
    },
    projects: {
      pos: isMobile ? new THREE.Vector3(-0.2, 2.35, 1.45) : new THREE.Vector3(-0.1, 2.0, 1.35),
      look: isMobile ? new THREE.Vector3(-1.5, 0.75, -1.85) : new THREE.Vector3(-2.15, 1.0, -1.85)
    },
    certificates: {
      pos: isMobile ? new THREE.Vector3(-0.85, 2.4, 1.75) : new THREE.Vector3(-0.7, 2.2, 1.65),
      look: isMobile ? new THREE.Vector3(-1.65, 1.65, -2.45) : new THREE.Vector3(-2.15, 1.9, -2.45)
    },
    techlab: {
      pos: isMobile ? new THREE.Vector3(-0.4, 2.6, 2.7) : new THREE.Vector3(-0.55, 2.25, 2.45),
      look: isMobile ? new THREE.Vector3(-3.35, 0.65, -0.35) : new THREE.Vector3(-3.7, 0.95, -0.4)
    },
    ai: {
      pos: isMobile ? new THREE.Vector3(0.65, 2.55, 1.55) : new THREE.Vector3(0.6, 2.15, 1.5),
      look: isMobile ? new THREE.Vector3(-0.95, 1.05, -1.75) : new THREE.Vector3(-1.45, 1.35, -1.75)
    },
    gaming: {
      pos: isMobile ? new THREE.Vector3(-0.15, 2.3, 4.35) : new THREE.Vector3(-0.2, 1.9, 4.1),
      look: isMobile ? new THREE.Vector3(-1.85, 0.25, 1.95) : new THREE.Vector3(-2.25, 0.45, 1.95)
    },
    reading: {
      pos: isMobile ? new THREE.Vector3(1.5, 2.75, 4.4) : new THREE.Vector3(1.3, 2.35, 4.1),
      look: isMobile ? new THREE.Vector3(2.8, 0.65, -0.35) : new THREE.Vector3(2.25, 0.95, -0.45)
    },
    writing: {
      pos: isMobile ? new THREE.Vector3(2.2, 2.45, 1.65) : new THREE.Vector3(2.05, 2.05, 1.5),
      look: isMobile ? new THREE.Vector3(1.55, 0.65, -1.78) : new THREE.Vector3(1.05, 0.92, -1.78)
    },
    roadmap: {
      pos: isMobile ? new THREE.Vector3(0.45, 2.35, 1.65) : new THREE.Vector3(0.45, 2.1, 1.55),
      look: isMobile ? new THREE.Vector3(0.15, 1.55, -2.45) : new THREE.Vector3(-0.25, 1.8, -2.45)
    },
    contact: {
      pos: isMobile ? new THREE.Vector3(0.4, 5.5, 10.1) : new THREE.Vector3(0.3, 4.6, 9.6),
      look: isMobile ? new THREE.Vector3(0.0, 0.25, -0.35) : new THREE.Vector3(-0.35, 0.72, -0.35)
    }
  };
}
