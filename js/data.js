import * as THREE from 'three';

export const SECTION_ORDER = [
  'hero', 'about', 'skills', 'projects', 'certificates', 'ai',
  'techlab', 'gaming', 'reading', 'writing', 'roadmap', 'contact'
];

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
    html: `<p>Tools practiced across coursework, packet labs, and projects:</p>
           <div class="skills-wrap">
             <span class="skill-tag">Wireshark (DNS &amp; ICMP)</span>
             <span class="skill-tag">Linux Mint CLI basics</span>
             <span class="skill-tag">SQL</span>
             <span class="skill-tag">Power BI</span>
             <span class="skill-tag">Excel &amp; Google Sheets</span>
             <span class="skill-tag">PHP / Laravel</span>
             <span class="skill-tag">Git &amp; GitHub</span>
             <span class="skill-tag">Canva</span>
             <span class="skill-tag">SOP writing</span>
           </div>`
  },
  projects: {
    badge: '03 // Projects',
    title: 'Systems & Architecture Work',
    html: `<ul class="card-list">
            <li class="card-item"><strong>MPrint Order &amp; Inventory Management System (Capstone 1, 2026)</strong><p>Scoped requirements and workflows to move a printing business from manual logs to a digital system. Link: none yet.</p></li>
            <li class="card-item"><strong>AniLink (Nov 2026 • TOGAF ADM)</strong><p>Co-developed a TOGAF architecture paper and pitch for a rice farmers' marketplace and delivery app. Link: none yet.</p></li>
            <li class="card-item"><strong>Tiya's Ledger (Google Sheets)</strong><p>Store credit and inventory tracker.</p><a class="card-link" href="https://raket.ph/midnightnymph" target="_blank" rel="noopener noreferrer">https://raket.ph/midnightnymph</a></li>
           </ul>`
  },
  certificates: {
    badge: '04 // Certificates',
    title: 'Credentials & Training',
    html: `<ul class="card-list">
            <li class="card-item"><strong>Google Cybersecurity Certificate</strong><p>Dec 2026</p></li>
            <li class="card-item"><strong>Cisco Introduction to Cybersecurity</strong><p>Dec 2026</p></li>
            <li class="card-item"><strong>TESDA Computer Systems Servicing (CSS) NC II</strong><p>In progress, target early 2027 (not yet earned)</p></li>
           </ul><p class="muted-note">Verification links: none yet.</p>`
  },
  ai: {
    badge: '05 // AI',
    title: 'Working With an AI Collaborator',
    html: `<p>That unnamed hologram projected from above my desk represents how I work alongside AI tools: as a patient study and thinking partner.</p>
           <p>I use AI to bounce ideas around, untangle troubleshooting steps, structure documentation, and iterate on code—keeping my own judgment, facts, and voice at the center.</p>`
  },
  techlab: {
    badge: '06 // Tech Lab',
    title: 'Servers, Soldering & TESDA CSS NC II',
    html: `<p>My small server setup and electronics repair bench are where I practice hardware servicing, soldering, diagnostics, and Linux Mint CLI basics while working toward TESDA Computer Systems Servicing NC II (in progress, target early 2027).</p>`
  },
  gaming: {
    badge: '07 // Gaming',
    title: 'Story-Driven Games',
    html: `<p>I unwind in my gaming corner with branching, story-driven games like <em>Detroit: Become Human</em>—not as a streamer, simply because I love thoughtful narratives and choices.</p>`
  },
  reading: {
    badge: '08 // Reading',
    title: 'Reading Nook & Bookshelves',
    html: `<p>On the softer half of my room, my reading nook and shelves hold <em>1984</em> and other dystopian and literary books—stories about memory, power, and privacy that also shape how I view technology.</p>`
  },
  writing: {
    badge: '09 // Writing',
    title: 'Creative Writing & Novels',
    html: `<p>I completed my novel <em>Ang Pagkatuyo ng mga Rosas</em> in July 2026 and share creative writing on Wattpad and AO3. Writing keeps both my creative soul and my technical documentation sharp.</p>`
  },
  roadmap: {
    badge: '10 // Roadmap',
    title: '2026 – Early 2027 Roadmap',
    html: `<p><strong>Dec 2026:</strong> Google Cybersecurity Certificate &amp; Cisco Introduction to Cybersecurity.</p>
           <p><strong>Early 2027 (Target):</strong> TESDA CSS NC II (currently in progress).</p>
           <p><strong>Next:</strong> OJT placement in IT support, cybersecurity, or documentation.</p>`
  },
  contact: {
    badge: '11 // Contact',
    title: 'Public Links',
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
      pos: isMobile ? new THREE.Vector3(0.4, 5.8, 9.6) : new THREE.Vector3(0.6, 4.6, 8.6),
      look: isMobile ? new THREE.Vector3(0.0, 0.5, -0.4) : new THREE.Vector3(0.0, 0.9, -0.4)
    },
    about: {
      pos: isMobile ? new THREE.Vector3(-0.3, 2.8, 2.6) : new THREE.Vector3(-0.4, 2.25, 2.2),
      look: isMobile ? new THREE.Vector3(-1.7, 0.9, -1.1) : new THREE.Vector3(-2.0, 1.0, -1.1)
    },
    skills: {
      pos: isMobile ? new THREE.Vector3(-0.5, 2.4, 1.4) : new THREE.Vector3(-0.6, 2.0, 1.1),
      look: isMobile ? new THREE.Vector3(-1.5, 0.9, -1.7) : new THREE.Vector3(-1.8, 0.95, -1.7)
    },
    projects: {
      pos: isMobile ? new THREE.Vector3(-0.2, 2.4, 1.5) : new THREE.Vector3(-0.3, 2.0, 1.25),
      look: isMobile ? new THREE.Vector3(-1.55, 1.0, -1.85) : new THREE.Vector3(-1.8, 1.05, -1.85)
    },
    certificates: {
      pos: isMobile ? new THREE.Vector3(-0.6, 2.6, 2.0) : new THREE.Vector3(-0.8, 2.25, 1.75),
      look: isMobile ? new THREE.Vector3(-1.75, 1.85, -2.4) : new THREE.Vector3(-2.0, 1.9, -2.4)
    },
    ai: {
      pos: isMobile ? new THREE.Vector3(0.5, 2.6, 1.8) : new THREE.Vector3(0.45, 2.2, 1.5),
      look: isMobile ? new THREE.Vector3(-0.95, 1.35, -1.38) : new THREE.Vector3(-1.2, 1.45, -1.4)
    },
    techlab: {
      pos: isMobile ? new THREE.Vector3(-0.8, 2.8, 2.9) : new THREE.Vector3(-0.95, 2.35, 2.4),
      look: isMobile ? new THREE.Vector3(-3.3, 0.95, -0.3) : new THREE.Vector3(-3.45, 1.05, -0.35)
    },
    gaming: {
      pos: isMobile ? new THREE.Vector3(-0.4, 2.4, 4.4) : new THREE.Vector3(-0.6, 1.9, 4.0),
      look: isMobile ? new THREE.Vector3(-2.35, 0.45, 1.85) : new THREE.Vector3(-2.5, 0.5, 1.85)
    },
    reading: {
      pos: isMobile ? new THREE.Vector3(1.8, 2.9, 4.2) : new THREE.Vector3(1.6, 2.4, 3.8),
      look: isMobile ? new THREE.Vector3(2.9, 0.9, -0.3) : new THREE.Vector3(2.6, 1.0, -0.4)
    },
    writing: {
      pos: isMobile ? new THREE.Vector3(2.4, 2.5, 1.6) : new THREE.Vector3(2.2, 2.1, 1.35),
      look: isMobile ? new THREE.Vector3(1.55, 0.9, -1.78) : new THREE.Vector3(1.25, 0.95, -1.78)
    },
    roadmap: {
      pos: isMobile ? new THREE.Vector3(0.6, 2.5, 1.8) : new THREE.Vector3(0.5, 2.15, 1.45),
      look: isMobile ? new THREE.Vector3(0.15, 1.75, -2.4) : new THREE.Vector3(-0.1, 1.8, -2.4)
    },
    contact: {
      pos: isMobile ? new THREE.Vector3(0.4, 5.4, 9.2) : new THREE.Vector3(0.6, 4.3, 8.2),
      look: isMobile ? new THREE.Vector3(0.0, 0.5, -0.4) : new THREE.Vector3(-0.2, 0.9, -0.4)
    }
  };
}
