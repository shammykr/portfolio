// Everything about you that is not a project lives here. Edit this file to change
// the hero, the "Now" section, experience, skills, education or the publication.

export const profile = {
  name: 'Shammy Kumar',
  role: 'Software Engineer',
  badge: 'MS Computer Engineering @ Stony Brook University',
  tagline:
    'I build backend systems, infrastructure and ML tooling. Four-plus years of industry experience, from enterprise tax platforms at Bank of America to a production scheduling system at Stony Brook Medicine.',
  location: 'Stony Brook, NY',
  email: 'shammykumarsbu27@gmail.com',
  github: 'https://github.com/shammykr',
  githubUser: 'shammykr',
  linkedin: 'https://linkedin.com/in/shammy1998',
  leetcode: 'https://leetcode.com/u/shammykr/',
  resume: 'Shammy_Kumar_Resume.pdf',
  avatar: 'avatar.jpg',
};

// Short, dated status. Update it when something changes; the date shows on the page.
export const now = {
  updated: '2026-12',
  items: [
    'Graduate Research Assistant at Stony Brook Medicine, building and running STMS, the scheduling and operations system for the Clinical Simulation Center.',
    'MS in Computer Engineering at Stony Brook University (CGPA 3.80), graduating May 2027.',
    'Writing a Multi-Paxos replicated bank in Go from scratch, test-first.',
    'Open to full-time software engineering roles starting in 2027.',
  ],
};

export type Job = {
  id: string;
  company: string;
  title: string;
  dates: string;
  location: string;
  points: string[];
};

export const experience: Job[] = [
  {
    id: 'sbm',
    company: 'Stony Brook Medicine',
    title: 'Graduate Research Assistant',
    dates: 'Feb 2026 – Present',
    location: 'Stony Brook, NY',
    points: [
      'Architected and launched a **production-grade web application using Next.js (SSR + optimized routing)**, improving initial page load performance by ~35%.',
      'Led end-to-end deployment on **Vercel**, managing environment variables, CI/CD pipelines, and automated builds, reducing release cycles from days to minutes.',
      'Diagnosed and resolved post-deployment issues including build failures, runtime errors, and performance bottlenecks, cutting production incidents by ~40%.',
      'Refactored core components and optimized API interactions, improving application reliability and reducing average response time by ~25%, leading to smoother user experience for 100+ active users.',
    ],
  },
  {
    id: 'bofa',
    company: 'Bank of America',
    title: 'Software Engineer',
    dates: 'Oct 2022 – Jul 2025',
    location: 'Gurugram, India',
    points: [
      'Architected migration of mission-critical legacy UI from AngularJS to **Angular 12**, reducing technical debt by 30% and improving performance by 25%.',
      'Strengthened enterprise security via **Role-Based Access Control (RBAC)**, resolving 85% of vulnerabilities and ensuring 100% audit compliance.',
      'Optimized high-reliability financial modules using **Spring Boot**, achieving 90%+ unit test coverage and decreasing production defects by 15%.',
      'Partnered with cross-functional teams to deliver **90+ user stories** for seamless tax payment processing across the APAC region.',
    ],
  },
  {
    id: 'infosys',
    company: 'Infosys',
    title: 'Systems Engineer',
    dates: 'Jan 2021 – Oct 2022',
    location: 'Gurugram, India',
    points: [
      'Spearheaded the transition of a monolithic application to a **Microservices architecture** using Java Spring Boot, improving system scalability by 2x.',
      'Optimized complex SQL queries and introduced database indexing, reducing average page load times by 40% for high-traffic modules.',
      'Developed and deployed CI/CD pipelines using Jenkins and Docker, cutting deployment time by 50% and enabling daily production releases.',
      'Mentored 3 junior developers on best practices in Java development, code reviews, and microservices design patterns.',
    ],
  },
];

export const skills = [
  {
    title: 'Languages',
    items: ['Java', 'Python', 'Go', 'C++', 'C', 'TypeScript', 'JavaScript', 'Kotlin', 'SQL'],
  },
  {
    title: 'Frameworks',
    items: ['Spring Boot', 'React', 'Next.js', 'Angular', 'Node.js', 'Express', 'FastAPI', 'Django', 'JUnit', 'Mockito'],
  },
  {
    title: 'Infrastructure & DevOps',
    items: ['Kubernetes', 'Docker', 'AWS', 'GCP', 'Azure', 'GitHub Actions', 'Jenkins', 'Prometheus', 'SonarQube'],
  },
  {
    title: 'Data & Messaging',
    items: ['PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'Kafka', 'RabbitMQ', 'ClickHouse', 'Elasticsearch', 'pgvector'],
  },
  {
    title: 'AI / Machine Learning',
    items: ['PyTorch', 'TensorFlow', 'Hugging Face', 'ONNX Runtime', 'SciBERT', 'NER', 'RAG', 'NumPy', 'Pandas'],
  },
];

export const education = [
  {
    school: 'Stony Brook University, New York',
    degree: 'MS in Computer Engineering',
    grade: 'CGPA: 3.80',
    dates: 'Aug 2025 – May 2027',
  },
  {
    school: 'Guru Gobind Singh Indraprastha University, Delhi',
    degree: 'B.Tech in Electrical & Electronics Engineering',
    grade: 'CGPA: 7.85',
    dates: 'Aug 2016 – Sep 2020',
    link: {
      label: 'View degree',
      href: 'https://drive.google.com/file/d/1_l_0rOdOhaBlctwI_x5zHTSslqxeiT6k/view?usp=drive_link',
    },
  },
];

export const publications = [
  {
    title: 'Machine Learning Approaches for Entity Extraction',
    venue: 'Decision Intelligence, Springer',
    date: 'Nov 2023',
    href: 'https://link.springer.com/chapter/10.1007/978-981-99-5997-6_25',
    tags: ['SciBERT', 'NER', 'Model Training'],
  },
];
