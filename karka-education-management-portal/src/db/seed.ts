import bcrypt from 'bcryptjs';

export async function getSeedData() {
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('Password123!', salt);
  const now = new Date().toISOString();

  // 30 Students Data
  const studentProfiles = [
    {
      id: 'u-student-1',
      name: 'Arun Karthik',
      email: 'arun.karthik@karka.edu',
      department: 'Computer Science & Engineering',
      bio: 'Pre-final year undergraduate specializing in Artificial Intelligence and Web Systems. Academic Class Representative.',
      phone: '+91 98401 23456',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-2',
      name: 'Deepika Sundaram',
      email: 'deepika.sundaram@karka.edu',
      department: 'Artificial Intelligence & Data Science',
      bio: 'Rank holder student exploring deep neural architectures, transformer models, and algorithmic optimization.',
      phone: '+91 98402 34567',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-3',
      name: 'Vijay Raghavan',
      email: 'vijay.raghavan@karka.edu',
      department: 'Computer Science & Engineering',
      bio: 'University athlete (Cricket Team Captain) working on balancing tournament travels with core engineering coursework.',
      phone: '+91 98403 45678',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-4',
      name: 'Nithya Meenakshi',
      email: 'nithya.meenakshi@karka.edu',
      department: 'Electronics & Communication',
      bio: 'Senior capstone lead working on embedded microcontrollers, IoT sensor networks, and VLSI microelectronics.',
      phone: '+91 98404 56789',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-5',
      name: 'Karthikeyan Senthil',
      email: 'karthikeyan.s@karka.edu',
      department: 'Information Technology',
      bio: 'Full-stack developer enthusiastic about distributed systems, microservices, and high-concurrency databases.',
      phone: '+91 98405 67890',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-6',
      name: 'Swathi Natarajan',
      email: 'swathi.natarajan@karka.edu',
      department: 'Computer Science & Engineering',
      bio: 'Competitive programmer and open source contributor with 500+ LeetCode problems solved.',
      phone: '+91 98406 78901',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-7',
      name: 'Praveen Kumar V.',
      email: 'praveen.kumar@karka.edu',
      department: 'Artificial Intelligence & Data Science',
      bio: 'Machine learning practitioner working on Indic LLMs and computer vision for agricultural pest detection.',
      phone: '+91 98407 89012',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-8',
      name: 'Abirami Venkataraman',
      email: 'abirami.v@karka.edu',
      department: 'Electronics & Communication',
      bio: 'Robotics enthusiast with interest in ROS 2, autonomous mobile robots, and FPGA digital synthesis.',
      phone: '+91 98408 90123',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-9',
      name: 'Saravanan Krishnamurthy',
      email: 'saravanan.k@karka.edu',
      department: 'Mechanical Engineering',
      bio: 'Computational fluid dynamics researcher working on aerodynamic optimization for electric vehicles.',
      phone: '+91 98409 01234',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-10',
      name: 'Priyanka Selvam',
      email: 'priyanka.selvam@karka.edu',
      department: 'Information Technology',
      bio: 'Cybersecurity student focusing on penetration testing, web application firewalls, and cryptography.',
      phone: '+91 98410 12345',
      avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-11',
      name: 'Vigneshwaran Raman',
      email: 'vigneshwaran.r@karka.edu',
      department: 'Computer Science & Engineering',
      bio: 'Cloud and DevOps architect in training, focusing on Kubernetes clusters and automated CI/CD pipelines.',
      phone: '+91 98411 23456',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-12',
      name: 'Harini Subramanian',
      email: 'harini.subramanian@karka.edu',
      department: 'Data Science & Analytics',
      bio: 'Statistical data scientist specializing in Bayesian models, econometric forecasting, and BigQuery.',
      phone: '+91 98412 34567',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-13',
      name: 'Gokulnath Murugan',
      email: 'gokulnath.m@karka.edu',
      department: 'Civil & Structural Engineering',
      bio: 'Structural engineering major researching earthquake-resistant concrete composites and BIM modeling.',
      phone: '+91 98413 45678',
      avatar: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-14',
      name: 'Divya Bharathi',
      email: 'divya.bharathi@karka.edu',
      department: 'Artificial Intelligence & Neural Systems',
      bio: 'Natural language processing researcher exploring Tamil speech-to-text models and low-resource Indic tokenizers.',
      phone: '+91 98414 56789',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-15',
      name: 'Aravind Swamy S.',
      email: 'aravind.swamy@karka.edu',
      department: 'Electronics & Communication',
      bio: 'RF circuit designer and antenna propagation specialist working on 5G/6G millimeter wave arrays.',
      phone: '+91 98415 67890',
      avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-16',
      name: 'Lavanya Krishnan',
      email: 'lavanya.krishnan@karka.edu',
      department: 'Computer Science & Engineering',
      bio: 'Software engineer focusing on human-computer interaction, accessible design systems, and frontend performance.',
      phone: '+91 98416 78901',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-17',
      name: 'Naveen Raj P.',
      email: 'naveen.raj@karka.edu',
      department: 'Information Technology',
      bio: 'Backend systems engineer passionate about Go, distributed caching, and zero-trust security architecture.',
      phone: '+91 98417 89012',
      avatar: 'https://images.unsplash.com/photo-1480429370139-e0132c086e2a?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-18',
      name: 'Preethi Venkataraman',
      email: 'preethi.v@karka.edu',
      department: 'Data Science & Analytics',
      bio: 'Quantitative researcher working on algorithmic trading frameworks and reinforcement learning.',
      phone: '+91 98418 90123',
      avatar: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-19',
      name: 'Manoj Prabhakar',
      email: 'manoj.prabhakar@karka.edu',
      department: 'Electrical & Electronics Engineering',
      bio: 'Power systems engineer focusing on smart grid synchronization and battery management for EV charging.',
      phone: '+91 98419 01234',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-20',
      name: 'Keerthana Ramachandran',
      email: 'keerthana.r@karka.edu',
      department: 'Computer Science & Engineering',
      bio: 'Database systems enthusiast researching vector search indexing and consensus protocols in distributed ledgers.',
      phone: '+91 98420 12345',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-21',
      name: 'Sanjay Ganesan',
      email: 'sanjay.ganesan@karka.edu',
      department: 'Artificial Intelligence & Data Science',
      bio: 'Deep learning researcher specializing in GANs, diffusion models, and synthetic audio generation.',
      phone: '+91 98421 23456',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-22',
      name: 'Anitha Devi M.',
      email: 'anitha.devi@karka.edu',
      department: 'Electronics & Communication',
      bio: 'VLSI engineer working on low-power CMOS arithmetic units and Cadence Virtuoso layout verification.',
      phone: '+91 98422 34567',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-23',
      name: 'Balaji Srinivasan',
      email: 'balaji.s@karka.edu',
      department: 'Computer Science & Engineering',
      bio: 'Systems software developer with focus on Linux kernel module programming and memory allocator efficiency.',
      phone: '+91 98423 45678',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-24',
      name: 'Mohanapriya Thangavel',
      email: 'mohanapriya.t@karka.edu',
      department: 'Information Technology',
      bio: 'Web architect specializing in micro-frontends, WebSockets, and progressive web application performance.',
      phone: '+91 98424 56789',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-25',
      name: 'Vignesh Soundararajan',
      email: 'vignesh.soundar@karka.edu',
      department: 'Mechanical Engineering',
      bio: 'Additive manufacturing and generative design researcher building lightweight drone chassis.',
      phone: '+91 98425 67890',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-26',
      name: 'Sangeetha Rajendran',
      email: 'sangeetha.r@karka.edu',
      department: 'Data Science & Analytics',
      bio: 'Bioinformatics researcher applying transformer models to protein folding and genomic sequence alignment.',
      phone: '+91 98426 78901',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-27',
      name: 'Vignesh Babu K.',
      email: 'vignesh.babu@karka.edu',
      department: 'Civil & Structural Engineering',
      bio: 'Geotechnical engineer working on GIS landslide susceptibility mapping and soil stabilization techniques.',
      phone: '+91 98427 89012',
      avatar: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-28',
      name: 'Pavithra Sundaresan',
      email: 'pavithra.s@karka.edu',
      department: 'Artificial Intelligence & Neural Systems',
      bio: 'AI researcher working on medical imaging classification and ethical AI bias mitigation in healthcare.',
      phone: '+91 98428 90123',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-29',
      name: 'Dinesh Kumar T.',
      email: 'dinesh.k@karka.edu',
      department: 'Electronics & Communication',
      bio: 'Embedded IoT systems developer building low-power LoRaWAN sensor nodes for smart cities.',
      phone: '+91 98429 01234',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-student-30',
      name: 'Roshini Mohan',
      email: 'roshini.m@karka.edu',
      department: 'Computer Science & Engineering',
      bio: 'Cybersecurity analyst focusing on malware reverse engineering and kernel-level rootkit detection.',
      phone: '+91 98430 12345',
      avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200&auto=format&fit=crop&q=80'
    }
  ];

  // 17 Teachers Data
  const teacherProfiles = [
    {
      id: 'u-teacher-1',
      name: 'Dr. Murugan Swaminathan',
      email: 'murugan.swaminathan@karka.edu',
      department: 'Artificial Intelligence & Neural Systems',
      bio: 'Ph.D. IIT Madras. Senior Professor with 16+ years research in Deep Learning, Computer Vision, and Neural Networks.',
      phone: '+91 94441 11001',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-teacher-2',
      name: 'Prof. Ananya Ramanathan',
      email: 'ananya.ramanathan@karka.edu',
      department: 'Computer Science & Engineering',
      bio: 'M.Tech NIT Trichy. Associate Professor specializing in Data Structures, Advanced Algorithms, and Competitive Programming.',
      phone: '+91 94441 11002',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-teacher-3',
      name: 'Dr. Senthil Kumar',
      email: 'senthil.kumar@karka.edu',
      department: 'Cloud Computing & Distributed Systems',
      bio: 'Ph.D. Anna University. Ex-Cloud Solutions Architect, researching scalable distributed kernels and microservices.',
      phone: '+91 94441 11003',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-teacher-4',
      name: 'Dr. Meenakshi Sundaram',
      email: 'meenakshi.sundaram@karka.edu',
      department: 'Mathematics & Discrete Structures',
      bio: 'Ph.D. Ramanujan Institute for Advanced Study in Mathematics. Authority on Combinatorics, Graph Theory, and Cryptographic Math.',
      phone: '+91 94441 11004',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-teacher-5',
      name: 'Prof. Rajeshwari Chandran',
      email: 'rajeshwari.c@karka.edu',
      department: 'Cyber Security & Cryptography',
      bio: 'M.Tech IIT Bombay. Certified Ethical Hacker (CEH) and CISSP trainer, advising national cyber defense infrastructure.',
      phone: '+91 94441 11005',
      avatar: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-teacher-6',
      name: 'Dr. Karthik Subramanian',
      email: 'karthik.subramanian@karka.edu',
      department: 'Machine Learning & Data Mining',
      bio: 'Ph.D. IISc Bangalore. Author of 40+ international journals in Reinforcement Learning, Multi-Agent Systems, and Robotics.',
      phone: '+91 94441 11006',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-teacher-7',
      name: 'Dr. Jayanthi Natarajan',
      email: 'jayanthi.natarajan@karka.edu',
      department: 'Software Engineering & Clean Architecture',
      bio: 'Ph.D. Anna University. 18 years consulting for enterprise engineering leaders in Clean Architecture and Micro-Frontends.',
      phone: '+91 94441 11007',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-teacher-8',
      name: 'Prof. Kaviya Subramanian',
      email: 'kaviya.subramanian@karka.edu',
      department: 'Full-Stack Systems & API Design',
      bio: 'M.S. University of Waterloo. High-performance API architect, React contributor, and mentor for national hackathon champions.',
      phone: '+91 94441 11008',
      avatar: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-teacher-9',
      name: 'Dr. G. Balasubramanian',
      email: 'g.balasubramanian@karka.edu',
      department: 'Database Systems & Query Optimization',
      bio: 'Ph.D. IIT Madras. ACM Senior Member with focus on Relational Query Engines, ACID guarantees, and Vector Databases.',
      phone: '+91 94441 11009',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-teacher-10',
      name: 'Prof. Dinesh Ramakrishnan',
      email: 'dinesh.ramakrishnan@karka.edu',
      department: 'Internet of Things & Embedded Sensors',
      bio: 'M.S. BITS Pilani. Embedded hardware specialist with extensive industry projects in Smart Agriculture, ESP32, and Edge AI.',
      phone: '+91 94441 11010',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-teacher-11',
      name: 'Dr. Soundarya Venkataraman',
      email: 'soundarya.venkataraman@karka.edu',
      department: 'Tamil Computational Linguistics & NLP',
      bio: 'Ph.D. Anna University. Pioneering researcher in Tamil Natural Language Processing, morphological parsing, and Indic language models.',
      phone: '+91 94441 11011',
      avatar: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-teacher-12',
      name: 'Prof. Vigneshwaran Thanikachalam',
      email: 'vigneshwaran.t@karka.edu',
      department: 'DevOps & Site Reliability Engineering',
      bio: 'M.Tech NIT Surathkal. Certified Kubernetes Administrator (CKA), specializing in GitOps, Terraform, and cloud reliability.',
      phone: '+91 94441 11012',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-teacher-13',
      name: 'Dr. Revathi Chellappan',
      email: 'revathi.chellappan@karka.edu',
      department: 'Electronics & VLSI Microelectronics',
      bio: 'Ph.D. IIT Roorkee. Semiconductor researcher with focus on CMOS Design, FPGA Prototyping, and Verilog HDL Synthesis.',
      phone: '+91 94441 11013',
      avatar: 'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-teacher-14',
      name: 'Prof. Ashwin Narayanan',
      email: 'ashwin.narayanan@karka.edu',
      department: 'Robotics & Autonomous Systems',
      bio: 'M.Tech IIT Kharagpur. Robotics developer specializing in ROS 2, robot kinematics, LiDAR SLAM, and drone path planning.',
      phone: '+91 94441 11014',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-teacher-15',
      name: 'Dr. Padmavathi Krishnan',
      email: 'padmavathi.krishnan@karka.edu',
      department: 'Quantum Computing & Information Theory',
      bio: 'Ph.D. IISc Bangalore. Quantum algorithm researcher specializing in Qiskit, quantum circuit optimization, and quantum simulation.',
      phone: '+91 94441 11015',
      avatar: 'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-teacher-16',
      name: 'Prof. Saravanan Muthukumar',
      email: 'saravanan.m@karka.edu',
      department: 'Mobile Computing & App Engineering',
      bio: 'M.Tech CIT Coimbatore. Mobile ecosystem architect specializing in Cross-Platform Flutter, React Native, and Android Kotlin.',
      phone: '+91 94441 11016',
      avatar: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 'u-teacher-17',
      name: 'Dr. S. Vijayalakshmi',
      email: 's.vijayalakshmi@karka.edu',
      department: 'Engineering Management & Entrepreneurship',
      bio: 'Ph.D. IIM Bangalore. Dean of Management Studies, startup incubator mentor, and expert in Agile Product Delivery.',
      phone: '+91 94441 11017',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80'
    }
  ];

  // Admin Profile
  const adminProfile = {
    id: 'u-admin-1',
    name: 'Dr. S. Ranganathan',
    email: 'admin@karka.edu',
    passwordHash,
    role: 'ADMIN' as const,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    department: 'Academic Affairs & Registrar Directorate',
    bio: 'Registrar & Dean of Academic Governance at கற்க (Karka) Institute of Technology.',
    phone: '+91 94441 00001',
    status: 'ACTIVE' as const,
    isVerified: true,
    institutionName: 'கற்க (Karka) Institute of Technology',
    createdAt: '2023-01-01T08:00:00.000Z'
  };

  const users = [
    ...studentProfiles.map(s => ({
      ...s,
      passwordHash,
      role: 'STUDENT' as const,
      status: 'ACTIVE' as const,
      isVerified: true,
      institutionName: 'கற்க (Karka) Institute of Technology',
      createdAt: '2025-08-01T08:00:00.000Z'
    })),
    ...teacherProfiles.map(t => ({
      ...t,
      passwordHash,
      role: 'TEACHER' as const,
      status: 'ACTIVE' as const,
      isVerified: true,
      institutionName: 'கற்க (Karka) Institute of Technology',
      createdAt: '2024-06-15T08:00:00.000Z'
    })),
    adminProfile
  ];

  // 30 Courses
  const rawCourses = [
    {
      id: 'c-cs101',
      code: 'CS-101',
      name: 'Data Structures & Algorithmic Analysis',
      description: 'Rigorous foundation in trees, graphs, dynamic programming, algorithmic complexity, asymptotic analysis, and cache-oblivious designs.',
      category: 'Computer Science',
      teacherId: 'u-teacher-2',
      teacherName: 'Prof. Ananya Ramanathan',
      thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
      level: 'Beginner' as const,
      duration: '14 Weeks (4 Credits)',
      rating: 4.95,
      totalReviews: 320,
      featured: true,
      maxSeats: 60,
      schedule: [
        { day: 'Monday', time: '09:00 AM - 10:30 AM', room: 'Ramanujan Lecture Hall 1' },
        { day: 'Wednesday', time: '09:00 AM - 10:30 AM', room: 'Ramanujan Lecture Hall 1' }
      ],
      syllabus: [
        { week: 1, title: 'Complexity Analysis & Amortization', description: 'Big-O, Big-Omega, Master Theorem, and dynamic array amortization.', duration: '3 hours', lessons: ['Mathematical foundations', 'Asymptotic bounds', 'Amortized cost proofs'] },
        { week: 2, title: 'Balanced Search Trees & Heaps', description: 'AVL trees, Red-Black trees, B-Trees, and Binomial heaps.', duration: '3 hours', lessons: ['Rotations in AVL trees', 'Red-Black invariants', 'Priority queues in network routing'] }
      ]
    },
    {
      id: 'c-ai402',
      code: 'AI-402',
      name: 'Applied Machine Learning & Deep Neural Systems',
      description: 'Modern gradient optimization, convolutional architectures, self-attention, generative diffusion, transformer mechanics, and PyTorch deployment.',
      category: 'Artificial Intelligence',
      teacherId: 'u-teacher-1',
      teacherName: 'Dr. Murugan Swaminathan',
      thumbnail: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&auto=format&fit=crop&q=80',
      level: 'Advanced' as const,
      duration: '16 Weeks (4 Credits)',
      rating: 4.98,
      totalReviews: 485,
      featured: true,
      maxSeats: 50,
      schedule: [
        { day: 'Tuesday', time: '11:00 AM - 12:30 PM', room: 'Aryabhata Computing Center' },
        { day: 'Thursday', time: '11:00 AM - 12:30 PM', room: 'Aryabhata Computing Center' }
      ],
      syllabus: [
        { week: 1, title: 'Loss Landscapes & Optimization', description: 'Convex optimization, SGD with momentum, AdamW, and backpropagation gradients.', duration: '3 hours', lessons: ['Computational graphs', 'Automatic differentiation', 'Weight initialization theorems'] },
        { week: 2, title: 'Attention & Transformers', description: 'Scaled dot-product self-attention, positional encoding, and BERT/GPT architectures.', duration: '3 hours', lessons: ['Query-Key-Value mechanics', 'Multi-head projections', 'FlashAttention hardware optimizations'] }
      ]
    },
    {
      id: 'c-cs301',
      code: 'CS-301',
      name: 'Modern Web Architecture & Scalable Cloud Systems',
      description: 'Distributed microservices, event-driven pipelines, CQRS patterns, container orchestration with Kubernetes, and high-performance TypeScript APIs.',
      category: 'Web & Cloud Systems',
      teacherId: 'u-teacher-8',
      teacherName: 'Prof. Kaviya Subramanian',
      thumbnail: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=80',
      level: 'Intermediate' as const,
      duration: '12 Weeks (3 Credits)',
      rating: 4.91,
      totalReviews: 290,
      featured: true,
      maxSeats: 60,
      schedule: [
        { day: 'Monday', time: '02:00 PM - 03:30 PM', room: 'Turing Systems Lab' },
        { day: 'Thursday', time: '02:00 PM - 03:30 PM', room: 'Turing Systems Lab' }
      ],
      syllabus: [
        { week: 1, title: 'Distributed Systems & Cap Theorem', description: 'PACELC theorem, consensus algorithms, and event sourcing foundations.', duration: '3 hours', lessons: ['Distributed data consistency', 'Event-driven message brokers', 'Idempotent API design'] }
      ]
    },
    {
      id: 'c-math205',
      code: 'MATH-205',
      name: 'Discrete Mathematics & Combinatorial Graph Theory',
      description: 'Propositional logic, induction proofs, recurrence relations, generating functions, graph planarity, chromatic numbers, and modular arithmetic.',
      category: 'Mathematics & Foundations',
      teacherId: 'u-teacher-4',
      teacherName: 'Dr. Meenakshi Sundaram',
      thumbnail: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&auto=format&fit=crop&q=80',
      level: 'Intermediate' as const,
      duration: '14 Weeks (4 Credits)',
      rating: 4.86,
      totalReviews: 210,
      featured: true,
      maxSeats: 70,
      schedule: [
        { day: 'Monday', time: '11:00 AM - 12:30 PM', room: 'Sir C.V. Raman Auditorium' },
        { day: 'Friday', time: '11:00 AM - 12:30 PM', room: 'Sir C.V. Raman Auditorium' }
      ],
      syllabus: [
        { week: 1, title: 'Induction & Recurrence Relations', description: 'Strong mathematical induction, Master Theorem, and generating functions.', duration: '3 hours', lessons: ['Inductive base bounds', 'Homogeneous linear recurrences', 'Fibonacci closed forms'] }
      ]
    },
    {
      id: 'c-tam101',
      code: 'TAM-101',
      name: 'தமிழ் கணினி & மொழித் தொழில்நுட்பம் (Tamil Computational Linguistics)',
      description: 'தமிழ் இயற்கை மொழி ஆய்வு (NLP), உருபனியல் பகுப்பாய்வு, யூனிகோட் தரநிலைகள், மற்றும் தமிழ் பெரிய மொழி மாதிரிகள் (Indic LLMs).',
      category: 'Linguistics & Tamil Computing',
      teacherId: 'u-teacher-11',
      teacherName: 'Dr. Soundarya Venkataraman',
      thumbnail: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&auto=format&fit=crop&q=80',
      level: 'Beginner' as const,
      duration: '12 Weeks (3 Credits)',
      rating: 4.97,
      totalReviews: 380,
      featured: true,
      maxSeats: 50,
      schedule: [
        { day: 'Tuesday', time: '09:00 AM - 10:30 AM', room: 'Thiruvalluvar Language Lab' },
        { day: 'Thursday', time: '09:00 AM - 10:30 AM', room: 'Thiruvalluvar Language Lab' }
      ],
      syllabus: [
        { week: 1, title: 'தமிழ் வரிவடிவங்களும் யூனிகோட் குறியீட்டு முறையும்', description: 'தமிழ் எழுத்துக்களின் கணினி கட்டமைப்பு மற்றும் எழுத்துரு நுட்பங்கள்.', duration: '3 hours', lessons: ['யூனிகோட் பிளாக் வரைபடம்', 'தமிழ் எழுத்து மாற்றிகள்', 'பைத்தான் உருபனியல் நூலகங்கள்'] }
      ]
    },
    {
      id: 'c-sec401',
      code: 'SEC-401',
      name: 'Cyber Threat Intelligence & Applied Cryptography',
      description: 'Elliptic curve cryptography, zero-knowledge proofs, vulnerability exploitation, web application security (OWASP Top 10), and SIEM SOC operations.',
      category: 'Cyber Security',
      teacherId: 'u-teacher-5',
      teacherName: 'Prof. Rajeshwari Chandran',
      thumbnail: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop&q=80',
      level: 'Advanced' as const,
      duration: '14 Weeks (4 Credits)',
      rating: 4.93,
      totalReviews: 240,
      featured: false,
      maxSeats: 45,
      schedule: [
        { day: 'Wednesday', time: '02:00 PM - 05:00 PM', room: 'Cyber Defense War Room' }
      ],
      syllabus: [
        { week: 1, title: 'Public Key Cryptography & ECC', description: 'RSA factorization complexity, Diffie-Hellman key exchanges, and Galois Fields.', duration: '3 hours', lessons: ['Modular arithmetic in cryptography', 'ECDSA signature verification', 'Post-quantum lattice primitives'] }
      ]
    },
    {
      id: 'c-db302',
      code: 'DB-302',
      name: 'Database Engine Internals & Vector Indexing',
      description: 'Storage managers, B+ tree concurrency protocols, Write-Ahead Logging (ARIES), Cost-Based Optimizers, and HNSW vector similarity search for AI.',
      category: 'Database Systems',
      teacherId: 'u-teacher-9',
      teacherName: 'Dr. G. Balasubramanian',
      thumbnail: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&auto=format&fit=crop&q=80',
      level: 'Advanced' as const,
      duration: '14 Weeks (3 Credits)',
      rating: 4.88,
      totalReviews: 195,
      featured: false,
      maxSeats: 50,
      schedule: [
        { day: 'Tuesday', time: '02:00 PM - 03:30 PM', room: 'Database Systems Lab' },
        { day: 'Friday', time: '02:00 PM - 03:30 PM', room: 'Database Systems Lab' }
      ],
      syllabus: [
        { week: 1, title: 'Storage Engines & Buffer Pools', description: 'Slotted-page architecture, disk block layout, and Clock/LRU-K eviction algorithms.', duration: '3 hours', lessons: ['Page binary layouts', 'Direct I/O bypasses', 'Buffer pool frame synchronization'] }
      ]
    },
    {
      id: 'c-cld405',
      code: 'CLD-405',
      name: 'Cloud Native Microservices & Kubernetes Orchestration',
      description: 'Container runtimes, Envoy service mesh, eBPF network observability, GitOps with ArgoCD, and multi-region fault tolerance on AWS/GCP.',
      category: 'Web & Cloud Systems',
      teacherId: 'u-teacher-3',
      teacherName: 'Dr. Senthil Kumar',
      thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80',
      level: 'Advanced' as const,
      duration: '12 Weeks (3 Credits)',
      rating: 4.94,
      totalReviews: 310,
      featured: false,
      maxSeats: 55,
      schedule: [
        { day: 'Wednesday', time: '10:30 AM - 12:00 PM', room: 'Cloud Computing Lab' },
        { day: 'Friday', time: '10:30 AM - 12:00 PM', room: 'Cloud Computing Lab' }
      ],
      syllabus: [
        { week: 1, title: 'Container Isolation & Cgroups v2', description: 'Linux namespaces, overlay filesystems, and container resource limits.', duration: '3 hours', lessons: ['Namespace isolation mechanisms', 'Seccomp system call filtering', 'Cgroups memory management'] }
      ]
    },
    {
      id: 'c-iot301',
      code: 'IOT-301',
      name: 'Embedded Systems, Sensor Networks & Edge AI',
      description: 'ESP32 firmware, FreeRTOS multi-threading, MQTT protocols, LoRaWAN long-range telemetry, and TensorFlow Lite Micro deployment on ARM Cortex.',
      category: 'Electronics & Hardware',
      teacherId: 'u-teacher-10',
      teacherName: 'Prof. Dinesh Ramakrishnan',
      thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
      level: 'Intermediate' as const,
      duration: '14 Weeks (4 Credits)',
      rating: 4.89,
      totalReviews: 225,
      featured: false,
      maxSeats: 40,
      schedule: [
        { day: 'Tuesday', time: '02:00 PM - 05:00 PM', room: 'IoT Embedded Hardware Workshop' }
      ],
      syllabus: [
        { week: 1, title: 'Microcontroller Architecture & Interrupt Handlers', description: 'ARM Cortex memory mapping, GPIO registers, and hardware ISR routines.', duration: '3 hours', lessons: ['Register-level GPIO manipulation', 'Hardware interrupt vectors', 'DMA data transfers'] }
      ]
    },
    {
      id: 'c-vlsi301',
      code: 'VLSI-301',
      name: 'CMOS Digital VLSI Design & ASIC Synthesis',
      description: 'MOSFET physics, static CMOS logic, transmission gates, dynamic power dissipation, Cadence Virtuoso layout, and Verilog HDL digital synthesis.',
      category: 'Electronics & Hardware',
      teacherId: 'u-teacher-13',
      teacherName: 'Dr. Revathi Chellappan',
      thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
      level: 'Advanced' as const,
      duration: '16 Weeks (4 Credits)',
      rating: 4.87,
      totalReviews: 180,
      featured: false,
      maxSeats: 40,
      schedule: [
        { day: 'Monday', time: '02:00 PM - 05:00 PM', room: 'VLSI Silicon Cleanroom' }
      ],
      syllabus: [
        { week: 1, title: 'MOSFET Current-Voltage Physics', description: 'Sub-threshold conduction, channel length modulation, and velocity saturation.', duration: '3 hours', lessons: ['Level 1 MOSFET equations', 'Parasitic capacitance modeling', 'Propagation delay RC models'] }
      ]
    },
    {
      id: 'c-rob401',
      code: 'ROB-401',
      name: 'Autonomous Robotics, Kinematics & LiDAR SLAM',
      description: 'Forward/inverse kinematics, Denavit-Hartenberg parameters, ROS 2 nodes, Kalman filters, and Cartographer 2D/3D point cloud mapping.',
      category: 'Robotics & Automation',
      teacherId: 'u-teacher-14',
      teacherName: 'Prof. Ashwin Narayanan',
      thumbnail: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&auto=format&fit=crop&q=80',
      level: 'Advanced' as const,
      duration: '14 Weeks (4 Credits)',
      rating: 4.92,
      totalReviews: 205,
      featured: false,
      maxSeats: 35,
      schedule: [
        { day: 'Thursday', time: '02:00 PM - 05:00 PM', room: 'Autonomous Robotics Arena' }
      ],
      syllabus: [
        { week: 1, title: 'Kinematics & Coordinate Transformations', description: 'Homogeneous transformations, rotation matrices, and DH parameter conventions.', duration: '3 hours', lessons: ['SE(3) rigid body transforms', 'Jacobian singularity analysis', 'ROS 2 tf2 transform trees'] }
      ]
    },
    {
      id: 'c-ai480',
      code: 'AI-480',
      name: 'Natural Language Processing & Large Language Models',
      description: 'Word embeddings, Transformer attention mechanisms, RLHF alignment, prompt engineering, quantization (bitsandbytes), and LoRA fine-tuning.',
      category: 'Artificial Intelligence',
      teacherId: 'u-teacher-1',
      teacherName: 'Dr. Murugan Swaminathan',
      thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
      level: 'Advanced' as const,
      duration: '14 Weeks (4 Credits)',
      rating: 4.96,
      totalReviews: 340,
      featured: true,
      maxSeats: 50,
      schedule: [
        { day: 'Tuesday', time: '03:30 PM - 05:00 PM', room: 'Aryabhata Computing Center' },
        { day: 'Friday', time: '03:30 PM - 05:00 PM', room: 'Aryabhata Computing Center' }
      ],
      syllabus: [
        { week: 1, title: 'Tokenization & Subword Modeling', description: 'Byte-Pair Encoding (BPE), SentencePiece, and WordPiece algorithms.', duration: '3 hours', lessons: ['Vocabulary compression bounds', 'Unicode byte fallbacks', 'Special token mechanics'] }
      ]
    },
    {
      id: 'c-ds410',
      code: 'DS-410',
      name: 'Big Data Engineering & Distributed Stream Processing',
      description: 'Apache Spark internal DAG execution, Apache Kafka event partitions, Delta Lake ACID table formats, and real-time streaming analytics.',
      category: 'Data Science',
      teacherId: 'u-teacher-6',
      teacherName: 'Dr. Karthik Subramanian',
      thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80',
      level: 'Advanced' as const,
      duration: '14 Weeks (4 Credits)',
      rating: 4.90,
      totalReviews: 260,
      featured: false,
      maxSeats: 55,
      schedule: [
        { day: 'Monday', time: '10:30 AM - 12:00 PM', room: 'Data Engineering Cluster' },
        { day: 'Wednesday', time: '10:30 AM - 12:00 PM', room: 'Data Engineering Cluster' }
      ],
      syllabus: [
        { week: 1, title: 'Spark Catalyst Optimizer & Tungsten Engine', description: 'Tungsten off-heap memory management and whole-stage code generation.', duration: '3 hours', lessons: ['Logical vs physical query plans', 'Shuffle partition tuning', 'Dynamic partition pruning'] }
      ]
    },
    {
      id: 'c-qnt501',
      code: 'QNT-501',
      name: 'Quantum Computing, Qubits & Quantum Algorithms',
      description: 'Quantum superposition, entanglement, Bloch sphere geometry, Grover search, Shor factorization, and hands-on Qiskit circuit execution.',
      category: 'Physics & Advanced Computing',
      teacherId: 'u-teacher-15',
      teacherName: 'Dr. Padmavathi Krishnan',
      thumbnail: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&auto=format&fit=crop&q=80',
      level: 'Advanced' as const,
      duration: '14 Weeks (3 Credits)',
      rating: 4.93,
      totalReviews: 170,
      featured: false,
      maxSeats: 30,
      schedule: [
        { day: 'Tuesday', time: '10:00 AM - 01:00 PM', room: 'Quantum Simulation Studio' }
      ],
      syllabus: [
        { week: 1, title: 'Hilbert Space & Single Qubit Gates', description: 'Pauli matrices, Hadamard gates, Phase shifts, and measurement projections.', duration: '3 hours', lessons: ['Dirac bra-ket notation', 'Bloch sphere state vector rotations', 'Density matrix representations'] }
      ]
    },
    {
      id: 'c-mob201',
      code: 'MOB-201',
      name: 'Cross-Platform Mobile App Engineering (Flutter & React Native)',
      description: 'Reactive state management, native bridges, offline-first SQLite sync, push notifications, and app store deployment automation.',
      category: 'Mobile & UI Engineering',
      teacherId: 'u-teacher-16',
      teacherName: 'Prof. Saravanan Muthukumar',
      thumbnail: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&auto=format&fit=crop&q=80',
      level: 'Intermediate' as const,
      duration: '14 Weeks (3 Credits)',
      rating: 4.89,
      totalReviews: 215,
      featured: false,
      maxSeats: 50,
      schedule: [
        { day: 'Friday', time: '02:00 PM - 05:00 PM', room: 'Mobile App Studio' }
      ],
      syllabus: [
        { week: 1, title: 'Declarative UI & Widget Tree Lifecycle', description: 'Flutter render objects and React Native bridge architecture.', duration: '3 hours', lessons: ['Stateful vs Stateless widgets', 'Asynchronous streams', 'Native device permissions'] }
      ]
    },
    {
      id: 'c-mgt401',
      code: 'MGT-401',
      name: 'Tech Entrepreneurship, Agile Management & IP Strategy',
      description: 'Startup venture incubation, Scrum / Kanban agile frameworks, customer discovery, venture capital term sheets, and patent filing strategies in India.',
      category: 'Management & Leadership',
      teacherId: 'u-teacher-17',
      teacherName: 'Dr. S. Vijayalakshmi',
      thumbnail: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&auto=format&fit=crop&q=80',
      level: 'Intermediate' as const,
      duration: '12 Weeks (3 Credits)',
      rating: 4.92,
      totalReviews: 275,
      featured: true,
      maxSeats: 60,
      schedule: [
        { day: 'Wednesday', time: '08:30 AM - 10:00 AM', room: 'Executive Seminar Hall' },
        { day: 'Friday', time: '08:30 AM - 10:00 AM', room: 'Executive Seminar Hall' }
      ],
      syllabus: [
        { week: 1, title: 'Lean Startup & Minimum Viable Product (MVP)', description: 'Hypothesis testing, product-market fit, and sprint retrospectives.', duration: '3 hours', lessons: ['Customer interview frameworks', 'Unit economics & CAC/LTV', 'Intellectual Property protection in India'] }
      ]
    }
  ];

  // Fill up to 30 courses total
  const additionalCourses = [
    { code: 'CS-202', name: 'Operating Systems & Concurrency Kernels', cat: 'Computer Science', tId: 'u-teacher-2', tName: 'Prof. Ananya Ramanathan' },
    { code: 'AI-201', name: 'Probability, Statistics & Stochastic Processes for AI', cat: 'Artificial Intelligence', tId: 'u-teacher-1', tName: 'Dr. Murugan Swaminathan' },
    { code: 'SEC-301', name: 'Network Security, Firewalls & VPN Architectures', cat: 'Cyber Security', tId: 'u-teacher-5', tName: 'Prof. Rajeshwari Chandran' },
    { code: 'CS-405', name: 'Compiler Design & LLVM Intermediate Representation', cat: 'Computer Science', tId: 'u-teacher-7', tName: 'Dr. Jayanthi Natarajan' },
    { code: 'DEV-301', name: 'Site Reliability Engineering & Observability (Grafana/Prometheus)', cat: 'Web & Cloud Systems', tId: 'u-teacher-12', tName: 'Prof. Vigneshwaran Thanikachalam' },
    { code: 'ECE-201', name: 'Digital Signal Processing & Fourier Transforms', cat: 'Electronics & Hardware', tId: 'u-teacher-13', tName: 'Dr. Revathi Chellappan' },
    { code: 'DS-201', name: 'Data Visualization, D3.js & Exploratory Analytics', cat: 'Data Science', tId: 'u-teacher-6', tName: 'Dr. Karthik Subramanian' },
    { code: 'AI-305', name: 'Computer Vision & Real-time Object Detection', cat: 'Artificial Intelligence', tId: 'u-teacher-1', tName: 'Dr. Murugan Swaminathan' },
    { code: 'CS-410', name: 'Distributed Consensus & Blockchain Cryptosystems', cat: 'Computer Science', tId: 'u-teacher-3', tName: 'Dr. Senthil Kumar' },
    { code: 'MECH-301', name: 'Finite Element Analysis & Computer Aided Simulation', cat: 'Mechanical & Civil', tId: 'u-teacher-14', tName: 'Prof. Ashwin Narayanan' },
    { code: 'CIV-301', name: 'Structural Dynamics & Green Building Architecture', cat: 'Mechanical & Civil', tId: 'u-teacher-10', tName: 'Prof. Dinesh Ramakrishnan' },
    { code: 'TAM-201', name: 'தமிழ் கல்வெட்டியல் & தொல்லியல் தரவுத்தளங்கள் (Epigraphy & Digital Archives)', cat: 'Linguistics & Tamil Computing', tId: 'u-teacher-11', tName: 'Dr. Soundarya Venkataraman' },
    { code: 'MGT-201', name: 'Product Management & Human-Centered UX Engineering', cat: 'Management & Leadership', tId: 'u-teacher-17', tName: 'Dr. S. Vijayalakshmi' },
    { code: 'CS-499', name: 'Senior Capstone Project & Technical Defense', cat: 'Computer Science', tId: 'u-teacher-7', tName: 'Dr. Jayanthi Natarajan' }
  ];

  const fullCourses = [...rawCourses];
  additionalCourses.forEach((c, idx) => {
    fullCourses.push({
      id: `c-extra-${idx + 1}`,
      code: c.code,
      name: c.name,
      description: `Comprehensive coursework covering ${c.name}, laboratory practicals, industrial case studies, and engineering projects.`,
      category: c.cat,
      teacherId: c.tId,
      teacherName: c.tName,
      thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80',
      level: 'Intermediate' as const,
      duration: '14 Weeks (3 Credits)',
      rating: 4.85 + (idx % 10) * 0.01,
      totalReviews: 120 + idx * 10,
      featured: false,
      maxSeats: 50,
      schedule: [
        { day: 'Wednesday', time: '02:00 PM - 03:30 PM', room: 'Aryabhata Hall' }
      ],
      syllabus: [
        { week: 1, title: 'Introduction & Core Foundations', description: 'Overview of foundational principles.', duration: '3 hours', lessons: ['Theory setup', 'Practical demonstration'] }
      ]
    });
  });

  // Enrollments: Assign each of the 30 students to 3-5 courses
  const enrollments: any[] = [];
  studentProfiles.forEach((student, sIdx) => {
    // Every student gets 3-4 courses based on index
    const courseIndices = [
      sIdx % fullCourses.length,
      (sIdx + 2) % fullCourses.length,
      (sIdx + 5) % fullCourses.length,
      (sIdx + 8) % fullCourses.length
    ];
    // deduplicate
    const uniqueCourseIndices = Array.from(new Set(courseIndices));
    uniqueCourseIndices.forEach((cIdx, eIdx) => {
      const course = fullCourses[cIdx];
      enrollments.push({
        id: `en-${student.id}-${course.id}`,
        studentId: student.id,
        studentName: student.name,
        courseId: course.id,
        enrolledAt: '2026-01-10T09:00:00.000Z',
        status: 'ACTIVE'
      });
    });
  });

  // Generate extensive attendance records across February 2026 for rich Heat Map display
  const attendance: any[] = [];
  const daysInFeb = [
    '2026-02-01', '2026-02-02', '2026-02-03', '2026-02-04', '2026-02-05', '2026-02-06',
    '2026-02-08', '2026-02-09', '2026-02-10', '2026-02-11', '2026-02-12', '2026-02-13',
    '2026-02-15', '2026-02-16', '2026-02-17', '2026-02-18', '2026-02-19', '2026-02-20',
    '2026-02-22', '2026-02-23', '2026-02-24', '2026-02-25', '2026-02-26', '2026-02-27',
    '2026-02-28'
  ];

  enrollments.forEach((en, enIdx) => {
    // Generate attendance per day for enrolled courses
    daysInFeb.forEach((dateStr, dIdx) => {
      // Determine present status with realistic student behavior
      let isPresent = true;
      let note = 'Present';

      if (en.studentId === 'u-student-3') {
        // Vijay Raghavan has low attendance due to cricket tournament travel (At-risk demo)
        isPresent = dIdx % 4 === 0;
        note = isPresent ? 'Present' : 'Athletic Tournament - Leave Applied';
      } else if (en.studentId === 'u-student-9' || en.studentId === 'u-student-27') {
        // Occasional at-risk attendance demo
        isPresent = dIdx % 3 !== 0;
        note = isPresent ? 'Present' : 'Unexcused Absence';
      } else {
        // Normal students: ~92-96% attendance
        const rand = (enIdx * 17 + dIdx * 23) % 100;
        isPresent = rand > 10;
        note = isPresent ? 'Present' : (rand > 5 ? 'Approved Medical Leave' : 'Late (Marked Partial)');
      }

      attendance.push({
        id: `att-${en.studentId}-${en.courseId}-${dateStr}`,
        studentId: en.studentId,
        courseId: en.courseId,
        date: dateStr,
        present: isPresent,
        note
      });
    });
  });

  // Assignments
  const assignments = [
    {
      id: 'asg-1',
      courseId: 'c-cs301',
      courseName: 'Modern Web Architecture & Scalable Cloud Systems',
      title: 'Project 1: Microservices API Gateway with JWT Auth & Rate Limiting',
      description: 'Design and deploy a distributed API gateway capable of token verification, token bucket rate limiting (100 req/min), and reverse proxy routing.',
      dueDate: '2026-03-01T23:59:59.000Z',
      maxScore: 100,
      instructions: 'Include architectural diagram, Postman collection, Docker Compose file, and automated test suite with >80% coverage.',
      createdAt: '2026-02-01T08:00:00.000Z'
    },
    {
      id: 'asg-2',
      courseId: 'c-ai402',
      courseName: 'Applied Machine Learning & Deep Neural Systems',
      title: 'Lab 2: Custom Multi-Head Attention & Transformer Layer from Scratch',
      description: 'Implement scaled dot-product attention, multi-head projection weights, layer normalization, and residual connections using raw NumPy/PyTorch primitives.',
      dueDate: '2026-03-08T23:59:59.000Z',
      maxScore: 100,
      instructions: 'Submit your clean Jupyter notebook (.ipynb) along with loss convergence curves for synthetic translation sequences.',
      createdAt: '2026-02-05T09:00:00.000Z'
    },
    {
      id: 'asg-3',
      courseId: 'c-math205',
      courseName: 'Discrete Mathematics & Combinatorial Graph Theory',
      title: 'Problem Set 3: Induction Proofs & Recurrence Relations',
      description: 'Complete problem set covering Master Theorem proofs, generating functions for Fibonacci variants, and graph coloring planar bounds.',
      dueDate: '2026-02-28T23:59:59.000Z',
      maxScore: 50,
      instructions: 'Submit typed LaTeX PDF with complete step-by-step inductive steps.',
      createdAt: '2026-02-10T10:00:00.000Z'
    },
    {
      id: 'asg-4',
      courseId: 'c-tam101',
      courseName: 'தமிழ் கணினி & மொழித் தொழில்நுட்பம் (Tamil Computational Linguistics)',
      title: 'செயல்முறை 1: தமிழ் உருபனியல் பகுப்பாய்வி (Morphological Analyzer in Python)',
      description: 'தமிழ் பெயர்ச்சொல் மற்றும் வினைச்சொற்களுக்கான விகுதிகளைப் பிரித்தெடுக்கும் நிரலை பைத்தான் வழியே உருவாக்குக.',
      dueDate: '2026-03-10T23:59:59.000Z',
      maxScore: 100,
      instructions: 'பைத்தான் நிரல் கோப்பு மற்றும் 50 மாதிரி தமிழ் சொற்களின் சோதனை முடிவுகளை சமர்ப்பிக்கவும்.',
      createdAt: '2026-02-12T10:00:00.000Z'
    },
    {
      id: 'asg-5',
      courseId: 'c-cs101',
      courseName: 'Data Structures & Algorithmic Analysis',
      title: 'Assignment 2: Red-Black Tree Balanced Search Engine',
      description: 'Implement self-balancing Red-Black binary search tree with O(log n) insertion, deletion, and rotation invariant assertions.',
      dueDate: '2026-03-05T23:59:59.000Z',
      maxScore: 100,
      instructions: 'Provide unit tests testing 10,000 randomized insertions and verifying black-height invariants.',
      createdAt: '2026-02-15T09:00:00.000Z'
    },
    {
      id: 'asg-6',
      courseId: 'c-sec401',
      courseName: 'Cyber Threat Intelligence & Applied Cryptography',
      title: 'Lab 1: Elliptic Curve Diffie-Hellman Key Exchange Implementation',
      description: 'Construct finite field point addition and scalar multiplication for secp256k1 elliptic curve in pure Python.',
      dueDate: '2026-03-12T23:59:59.000Z',
      maxScore: 100,
      instructions: 'Submit source code and mathematical proof validating associative group laws.',
      createdAt: '2026-02-16T10:00:00.000Z'
    }
  ];

  // Submissions
  const submissions = [
    {
      id: 'sub-1',
      assignmentId: 'asg-1',
      assignmentTitle: 'Project 1: Microservices API Gateway with JWT Auth & Rate Limiting',
      courseId: 'c-cs301',
      studentId: 'u-student-1',
      studentName: 'Arun Karthik',
      content: 'Completed the full gateway implementation with TypeScript, Redis token bucket rate limiting, and automated health checks.',
      link: 'https://github.com/arunkarthik-karka/cloud-gateway-system',
      submittedAt: '2026-02-20T14:30:00.000Z',
      score: 96,
      feedback: 'Outstanding architectural modularity and thorough integration test harness. Excellent handling of edge case replay attacks.',
      aiFeedback: 'Code exhibits high architectural cleanliness (Grade A). Memory allocation profiling confirms 0 memory leaks under 5,000 req/sec benchmark.',
      gradedAt: '2026-02-22T11:00:00.000Z',
      gradedBy: 'Prof. Kaviya Subramanian'
    },
    {
      id: 'sub-2',
      assignmentId: 'asg-2',
      assignmentTitle: 'Lab 2: Custom Multi-Head Attention & Transformer Layer from Scratch',
      courseId: 'c-ai402',
      studentId: 'u-student-1',
      studentName: 'Arun Karthik',
      content: 'Implemented tensor-sliced 8-head self-attention module with causal mask support and sinusoidal positional encoding.',
      link: 'https://github.com/arunkarthik-karka/nano-transformer-pytorch',
      submittedAt: '2026-02-24T18:15:00.000Z',
      score: 94,
      feedback: 'Solid mathematical tensor handling. Ensure gradient clipping is configured when training on sequence lengths exceeding 1024 tokens.',
      aiFeedback: 'Matrix transposition and tensor dimension alignment verified. Loss curves demonstrate smooth logarithmic convergence.',
      gradedAt: '2026-02-25T16:00:00.000Z',
      gradedBy: 'Dr. Murugan Swaminathan'
    },
    {
      id: 'sub-3',
      assignmentId: 'asg-3',
      assignmentTitle: 'Problem Set 3: Induction Proofs & Recurrence Relations',
      courseId: 'c-math205',
      studentId: 'u-student-3',
      studentName: 'Vijay Raghavan',
      content: 'Attached solutions for questions 1 through 3.',
      submittedAt: '2026-02-25T20:00:00.000Z',
      score: 22,
      feedback: 'Questions 4 and 5 missing. Induction base cases lacked boundary verification in problem 2.',
      gradedAt: '2026-02-26T10:00:00.000Z',
      gradedBy: 'Dr. Meenakshi Sundaram'
    },
    {
      id: 'sub-4',
      assignmentId: 'asg-2',
      assignmentTitle: 'Lab 2: Custom Multi-Head Attention & Transformer Layer from Scratch',
      courseId: 'c-ai402',
      studentId: 'u-student-2',
      studentName: 'Deepika Sundaram',
      content: 'Implemented FlashAttention kernel integration and multi-query attention variations with full PyTorch JIT compilation.',
      link: 'https://github.com/deepika-sundaram/flash-attention-pytorch',
      submittedAt: '2026-02-24T12:00:00.000Z',
      score: 99,
      feedback: 'Masterful execution. JIT kernel optimizations achieved 3.2x speedup over vanilla attention.',
      aiFeedback: 'Flawless mathematical formulation. GPU memory footprint is optimal.',
      gradedAt: '2026-02-25T14:00:00.000Z',
      gradedBy: 'Dr. Murugan Swaminathan'
    }
  ];

  // Exams
  const exams = [
    {
      id: 'ex-1',
      courseId: 'c-cs301',
      courseName: 'Modern Web Architecture & Scalable Cloud Systems',
      title: 'Midterm Examination: Distributed Protocols & System Design',
      examDate: '2026-03-15T10:00:00.000Z',
      maxScore: 100,
      weightPercent: 25
    },
    {
      id: 'ex-2',
      courseId: 'c-ai402',
      courseName: 'Applied Machine Learning & Deep Neural Systems',
      title: 'Midterm Exam: Backprop Calculus & Convolutional Architectures',
      examDate: '2026-03-18T13:00:00.000Z',
      maxScore: 100,
      weightPercent: 30
    },
    {
      id: 'ex-3',
      courseId: 'c-math205',
      courseName: 'Discrete Mathematics & Combinatorial Graph Theory',
      title: 'Midterm Exam 1: Combinatorics & Induction Systems',
      examDate: '2026-02-20T14:00:00.000Z',
      maxScore: 100,
      weightPercent: 25
    },
    {
      id: 'ex-4',
      courseId: 'c-cs101',
      courseName: 'Data Structures & Algorithmic Analysis',
      title: 'Midterm Exam: Tree Traversal, Graph Search & Dynamic Programming',
      examDate: '2026-03-20T10:00:00.000Z',
      maxScore: 100,
      weightPercent: 25
    }
  ];

  // Grades
  const grades = [
    {
      id: 'grd-1',
      examId: 'ex-3',
      examTitle: 'Midterm Exam 1: Combinatorics & Induction Systems',
      courseId: 'c-math205',
      courseName: 'Discrete Mathematics & Combinatorial Graph Theory',
      studentId: 'u-student-1',
      studentName: 'Arun Karthik',
      score: 76,
      maxScore: 100,
      percentage: 76,
      remarks: 'Satisfactory performance. Focus on Master Theorem recurrence relations and planar graph coloring bounds.',
      gradedAt: '2026-02-22T09:00:00.000Z'
    },
    {
      id: 'grd-2',
      examId: 'ex-3',
      examTitle: 'Midterm Exam 1: Combinatorics & Induction Systems',
      courseId: 'c-math205',
      courseName: 'Discrete Mathematics & Combinatorial Graph Theory',
      studentId: 'u-student-3',
      studentName: 'Vijay Raghavan',
      score: 42,
      maxScore: 100,
      percentage: 42,
      remarks: 'Below institutional threshold (50%). Urgent counseling and structured tutoring intervention required.',
      gradedAt: '2026-02-22T09:30:00.000Z'
    },
    {
      id: 'grd-3',
      examId: 'ex-3',
      examTitle: 'Midterm Exam 1: Combinatorics & Induction Systems',
      courseId: 'c-math205',
      courseName: 'Discrete Mathematics & Combinatorial Graph Theory',
      studentId: 'u-student-2',
      studentName: 'Deepika Sundaram',
      score: 98,
      maxScore: 100,
      percentage: 98,
      remarks: 'Top score in cohort. Flawless combinatorics proofs.',
      gradedAt: '2026-02-22T09:45:00.000Z'
    },
    {
      id: 'grd-4',
      examId: 'ex-3',
      examTitle: 'Midterm Exam 1: Combinatorics & Induction Systems',
      courseId: 'c-math205',
      courseName: 'Discrete Mathematics & Combinatorial Graph Theory',
      studentId: 'u-student-6',
      studentName: 'Swathi Natarajan',
      score: 91,
      maxScore: 100,
      percentage: 91,
      remarks: 'Excellent mastery of asymptotic proofs and graph chromatic numbers.',
      gradedAt: '2026-02-22T10:00:00.000Z'
    }
  ];

  // Announcements
  const announcements = [
    {
      id: 'ann-1',
      title: 'Spring 2026 Midterm Examination Timetables Published',
      content: 'The Office of the Registrar has published the finalized examination timetables and hall tickets for all 30 departments. Please review your personalized course schedules.',
      date: '2026-02-20T08:00:00.000Z',
      author: 'Dr. S. Ranganathan (Registrar)',
      category: 'ACADEMIC',
      isPinned: true
    },
    {
      id: 'ann-2',
      title: 'கற்க AI Hackathon & Tamil Computing Symposium 2026',
      content: 'Registration is now live for the Annual கற்க State-Level Hackathon focusing on Indic AI models, Tamil Natural Language Processing, and Cloud Robotics in Aryabhata Computing Hall.',
      date: '2026-02-18T11:30:00.000Z',
      author: 'Dr. Murugan Swaminathan',
      category: 'EVENT',
      isPinned: false
    },
    {
      id: 'ann-3',
      title: 'High-Performance GPU Cluster Upgrade Complete',
      content: 'The Turing GPU cluster maintenance has finished. 64 dedicated GPU nodes are now accessible for Deep Neural Systems (AI-402) and NLP (AI-480) student research projects.',
      date: '2026-02-15T15:00:00.000Z',
      author: 'Dr. Senthil Kumar',
      category: 'SYSTEM',
      isPinned: false
    }
  ];

  // AI Insights
  const aiInsights = [
    {
      id: 'ai-ins-1',
      studentId: 'u-student-1',
      studentName: 'Arun Karthik',
      courseId: 'c-math205',
      courseName: 'Discrete Mathematics & Combinatorial Graph Theory',
      riskScore: 28,
      isAtRisk: false,
      riskReasons: [
        'Midterm Exam 1 score (76%) trails your Computer Science core average (95%).'
      ],
      weakSubjects: ['Recurrence Relations', 'Induction Base Cases', 'Graph Planarity Bounds'],
      strongSubjects: ['Cloud Microservices Architecture', 'Deep Learning Backpropagation', 'Tamil NLP'],
      attendancePercent: 92.4,
      avgAssignmentScore: 95.0,
      avgExamScore: 76.0,
      overallGradePercent: 88.4,
      recommendationText: 'Arun demonstrates strong software engineering and neural systems mastery, with minor vulnerabilities in discrete recurrence relations. Allocating 2 focused hours per week to generating functions will secure top academic honors.',
      actionableSteps: [
        'Attend Dr. Meenakshi Sundaram Friday problem-solving sessions for recurrence relations.',
        'Review Chapter 4 Generating Functions in the Ramanujan Library reference text.',
        'Maintain current 92%+ attendance across remaining discrete math lectures.'
      ],
      generatedAt: now
    },
    {
      id: 'ai-ins-2',
      studentId: 'u-student-3',
      studentName: 'Vijay Raghavan',
      courseId: 'c-math205',
      courseName: 'Discrete Mathematics & Combinatorial Graph Theory',
      riskScore: 88,
      isAtRisk: true,
      riskReasons: [
        'Attendance in MATH-205 is 25% due to athletic tournament schedule conflicts.',
        'Assignment 3 score of 44% (22/50) and Midterm score of 42% are critically below the 50% passing threshold.'
      ],
      weakSubjects: ['Induction Proofs', 'Combinatorics', 'Modular Arithmetic'],
      strongSubjects: ['Applied Athletic Performance', 'Team Leadership'],
      attendancePercent: 25.0,
      avgAssignmentScore: 44.0,
      avgExamScore: 42.0,
      overallGradePercent: 43.0,
      recommendationText: 'CRITICAL ACADEMIC INTERVENTION REQUIRED: Student is at high risk of course failure due to tournament attendance conflicts. Immediate advisor counseling and supplementary peer tutoring is mandatory.',
      actionableSteps: [
        'Immediate counseling session with Dean Dr. S. Ranganathan and Dr. Meenakshi Sundaram.',
        'Enroll in the கற்க Peer Tutoring Program for Discrete Mathematics.',
        'Submit make-up assignments for missed problem sets.'
      ],
      generatedAt: now
    }
  ];

  // Audit Logs
  const auditLogs = [
    {
      id: 'log-1',
      action: 'SYSTEM_INITIALIZATION',
      category: 'SYSTEM',
      actorId: 'u-admin-1',
      actorName: 'Dr. S. Ranganathan',
      actorRole: 'ADMIN' as const,
      details: 'கற்க (Karka) Education Management Portal database initialized with 30 courses, 17 faculty profiles, and 30 student rosters.',
      ip: '127.0.0.1',
      timestamp: '2026-02-01T08:00:00.000Z'
    },
    {
      id: 'log-2',
      action: 'USER_LOGIN_SUCCESS',
      category: 'AUTH',
      actorId: 'u-student-1',
      actorName: 'Arun Karthik',
      actorRole: 'STUDENT' as const,
      details: 'Student authenticated successfully via secure session token.',
      ip: '192.168.1.45',
      timestamp: '2026-02-24T18:00:00.000Z'
    },
    {
      id: 'log-3',
      action: 'GRADE_SUBMITTED',
      category: 'ACADEMIC',
      actorId: 'u-teacher-8',
      actorName: 'Prof. Kaviya Subramanian',
      actorRole: 'TEACHER' as const,
      targetId: 'u-student-1',
      targetName: 'Arun Karthik',
      details: 'Graded Assignment 1 (Project 1: Microservices API Gateway) - Score: 96/100.',
      ip: '192.168.1.12',
      timestamp: '2026-02-25T16:00:00.000Z'
    }
  ];

  const systemSettings = {
    id: 'default',
    atRiskAttendanceThreshold: 75,
    atRiskScoreThreshold: 50,
    institutionName: 'கற்க (Karka) Institute of Technology',
    institutionDomain: 'karka.edu',
    allowPublicRegistration: true,
    maintenanceMode: false,
    lastBackupAt: now
  };

  return {
    users,
    courses: fullCourses,
    enrollments,
    attendance,
    assignments,
    submissions,
    exams,
    grades,
    announcements,
    aiInsights,
    auditLogs,
    systemSettings
  };
}
