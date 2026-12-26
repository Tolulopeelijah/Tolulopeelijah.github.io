/* Everything you are likely to edit lives here: the trace, research, projects, certificates, writing, books. */
window.SITE = {
  github: "https://github.com/Tolulopeelijah/",

  /* The trace in "About". Dates are "YYYY-MM" and both ends are included.
     Leave out `end` for something still running. A track with `points` shows single moments.
     kind picks the colour: study, work, community or teaching. */
  trace: {
    from: 2023, to: 2026,
    tracks: [
      { name: "Study", kind: "study", spans: [
        { name: "B.Tech, Computer Science", start: "2020", end: "2026-11", href: "#education", note: "Federal University of Technology, Akure. First Class Honours." }] },
      { name: "Internships", kind: "work", spans: [
        { name: "Hamoye", start: "2023-09", end: "2024-01", href: "#hamoye", note: "Data science intern. Led nine interns forecasting conflict fatalities in Africa." },
        { name: "STEMRES", start: "2025-05", end: "2025-08", href: "#stemres", note: "Research intern. Compared LLMs for a Nigerian edtech startup." }] },
      { name: "Startup", kind: "work", spans: [
        { name: "Tellect, co-founder and CTO", start: "2025-01", href: "#tellect", note: "Leading the tech unit and building a learning app for students." }] },
      { name: "Community", kind: "community", spans: [
        { name: "DSN, AI lead", start: "2025-01", end: "2026-01", href: "#dsn", note: "Volunteer deep learning and AI lead, Data Science Network Nigeria." }] },
      { name: "", kind: "community", spans: [
        { name: "The Programming Club FUTA", start: "2025-08", end: "2026-11", href: "#club", note: "Co-founder and lead. Joint projects, workshops and meetups." }] },
      { name: "Teaching", kind: "teaching", spans: [
        { name: "Guest lecture", start: "2025-02", end: "2025-02", href: "#lectures", note: "Data and business analytics, Digital Regenesys." },
        { name: "Guest lecture", start: "2026-10", end: "2026-10", href: "#lectures", note: "Data and business analytics, Digital Regenesys." }] },
      { name: "Certificates", kind: "study", points: [
        { name: "Intermediate Python", at: "2023-01", href: "#certificates", note: "DataCamp." },
        { name: "Python for ML", at: "2023-10", href: "#certificates", note: "Hamoye." },
        { name: "Image recognition", at: "2023-11", href: "#certificates", note: "Neural Network, Image Recognition and Object Detection. Hamoye." },
        { name: "Generative AI with LLMs", at: "2024-07", href: "#certificates", note: "Amazon Web Services." },
        { name: "Deep learning", at: "2025-03", href: "#certificates", note: "Getting Started with Deep Learning. NVIDIA." },
        { name: "RAG Systems Expert", at: "2025-06", href: "#certificates", note: "Ready Tensor." }] },
      { name: "Milestones", kind: "milestone", points: [
        { name: "StudyBuddy write-up", at: "2025-06", href: "#notes", note: "Published on Ready Tensor." },
        { name: "Pitchathon grant", at: "2026-08", href: "#leadership", note: "Won the DigiPlus Alliance Entrepreneurial Pitchathon grant." },
        { name: "Ricerca", at: "2026-09", href: "#research", note: "Final-year project on transformer inference, graded 88% (A)." },
        { name: "Convocation", at: "2026-11", href: "#education", note: "Graduated with First Class Honours." }] }
    ]
  },

  /* Add new research at the end; the first one is shown first. */
  research: [
    { title: "Ricerca: profiling and optimizing transformer inference",
      status: "Paper in progress",
      sketch: "pareto", /* the small drawing beside it; remove this line to hide it */
      summary: "Which combination of optimizations suits a given model on consumer hardware? Ricerca measures the options and uses Pareto frontier analysis to recommend one.",
      points: [
        "Turns PyTorch Profiler output into one health score for a model run.",
        "Puts FlashAttention, KV caching, quantization and torch.compile behind one interface.",
        "Recommends choices for latency, throughput or tight memory, and compares them in a dashboard."
      ],
      note: "Final-year project, graded 88% (A), supervised by Prof. O. O. Obe. Tested with GPT-2 and Llama on a 6th-generation Core i5 laptop with 16 GB RAM and no GPU.",
      code: "Profiling-and-Optimization-of-Transformer-Inference-on-Consumer-Hardware" }
  ],

  /* [name, issuer, date, link] */
  certificates: {
    main: [
      ["RAG Systems Expert", "Ready Tensor", "Jun 2025"],
      ["Getting Started with Deep Learning", "NVIDIA", "Mar 2025", "https://learn.nvidia.com/certificates?id=PUVX42d5QO2zPKt9DXkcLg"],
      ["Generative AI with Large Language Models", "Amazon Web Services", "Jul 2024", "https://www.coursera.org/verify/UDR9EJ49ANV7"],
      ["Neural Network, Image Recognition and Object Detection", "Hamoye", "Nov 2023", "https://app.hamoye.com/profile/17a63a5c8301f000/certificates/17e474aa1cc1f000"],
      ["Deep Neural Networks with PyTorch", "IBM", "Dec 2022", "https://www.coursera.org/account/accomplishments/verify/CJJHGKA9SKGF"]
    ],
    more: [
      ["Generative AI: The Evolution of Thoughtful Online Search", "LinkedIn", "Mar 2025", "https://www.linkedin.com/learning/certificates/ac3252a74eea3ebd546c4e9f591684653cd2ea467df336beb1279a895b112253/"],
      ["AI bootcamp participation", "Data Science Nigeria", "Oct 2024", "https://drive.google.com/file/d/1ho1BxQHy_MjAAEUeGD_T_lkwGSMAZX9S/view"],
      ["What Is Generative AI?", "LinkedIn", "Aug 2024", "https://www.linkedin.com/learning/certificates/2de41420c6f33cf5b0181e027c47504bc0721d99aa9b58d5c2fcbaeb2d2243cc/"],
      ["Developing Your Emotional Intelligence", "LinkedIn", "Aug 2024", "https://www.linkedin.com/learning/certificates/ff8ad7e33c452582b579eb199ff690a770227849a2eb740f4c15c6280e815b85/"],
      ["Introduction to Python for Machine Learning", "Hamoye", "Oct 2023", "https://app.hamoye.com/profile/17a63a5c8301f000/certificates/17a0b917e281f000"],
      ["Regression: Predicting Energy Efficiency of Buildings", "Hamoye", "Oct 2023", "https://app.hamoye.com/profile/17a63a5c8301f000/certificates/17b4b0addd81f000"],
      ["Intermediate Python", "DataCamp", "Jan 2023", "https://www.datacamp.com/statement-of-accomplishment/course/41f4e53da19a3083555dd26c2e5a0735601e45e5?raw=1"],
      ["Visualizing Filters of a CNN using TensorFlow", "Coursera", "Dec 2022", "https://www.coursera.org/account/accomplishments/verify/26FNNH64A8NU"]
    ]
  },

  projects: {
    "Agents and LLM apps": [
      { title: "Geospatial analysis and research agent", tag: "In development", repo: "AI-gosptial-analysis-and-research-system-", figures: [["Architecture", "images/projects/geospatial-architecture.png"]], stack: ["Flask", "MCP", "React", "Leaflet"],
        desc: "Ask a geographic question in plain language. The agent plans the steps, runs the spatial analysis and returns the answer on a map." },
      { title: "Research assistant agent", repo: "Research-assistant-agent", stack: ["CrewAI", "LangChain"],
        desc: "Finds, downloads and reads research papers, then pulls out the key methods and results." },
      { title: "StudyBuddy", repo: "studybuddy-rag", stack: ["RAG", "ChromaDB", "LangChain"],
        desc: "Writes questions from your course materials and gives feedback on your answers." },
      { title: "Omani Arabic mental health assistant", repo: "omani-mental-health-assitant", stack: ["GPT-4o", "Claude", "Voice"],
        desc: "A voice assistant that offers culturally sensitive support in Omani Arabic." },
      { title: "Git commit quality scorer", repo: "Git_commit_message_quality_scorer", stack: ["Python", "LLM"],
        desc: "An AI agent that scores how good your git commit messages are." }
    ],
    "Transformers and GPU": [
      { title: "Attention Is All You Need, from scratch", repo: "Transformer-implementation", stack: ["PyTorch"],
        desc: "My implementation of the Transformer paper, with notes on what I learned along the way." },
      { title: "100 days of CUDA kernels", tag: "Learning", repo: "100-days-of-cuda-kernels", stack: ["CUDA", "C++"],
        desc: "Learning GPU programming by writing one kernel at a time." }
    ],
    "Systems and software": [
      { title: "Disaster-resilient student record system", tag: "Group project", repo: "Disaster-Resilient-Distributed-Student-Record-System-in-a-Hybrid-Cloud-Environment", figures: [
          ["Architecture", "images/projects/records-architecture.png"],
          ["Data loss", "images/projects/records-data-loss.png"],
          ["Recovery time", "images/projects/records-recovery-time.png"]], stack: ["Distributed systems", "Simulation"],
        desc: "Design, modelling and simulation of a student record system on a hybrid cloud." },
      { title: "Attendance sheet OCR", repo: "Attendance-sheet-OCR-app", figures: [["Architecture", "images/projects/attendance-architecture.png"]], stack: ["FastAPI", "PaddleOCR", "OpenCV"],
        desc: "Scans attendance sheets, then updates a database or exports a spreadsheet." },
      { title: "Production Python drills", repo: "Common-Large-Scale-Production-codes-in-Python", stack: ["Python"],
        desc: "Practice implementations of production patterns: caching, rate limiting, circuit breakers, registries." },
      { title: "Sockconnect", repo: "Sockconnect", stack: ["Sockets", "Threading"],
        desc: "A threaded TCP server that connects two players for a game of tic-tac-toe." }
    ]
  },

  /* Newest first. read: "posts/my-post.html" */
  writing: [
    { title: "StudyBuddy: Interactive Questioning", date: "June 2025",
      read: "https://app.readytensor.ai/publications/a-rag-system-for-smart-educational-assessment-from-student-course-materials-4wqYEiwbmMF9",
      code: "https://github.com/Tolulopeelijah/studybuddy-rag" }
  ],

  books: {
    "Technical": [
      ["Deep Learning", "Ian Goodfellow", "Neural nets, regularization and generative models."],
      ["NLP with Transformers", "Tunstall et al.", "Hands-on projects with Hugging Face transformers."],
      ["Data Science from Scratch", "Joel Grus", "Data science functions written from scratch."],
      ["Machine Learning: An Algorithmic Perspective", "Stephen Marsland", "The algorithms behind machine learning and how they work."]
    ],
    "Personal development": [
      ["The Purpose Driven Life", "Rick Warren", "A 40-day spiritual journey of discovering God's purpose for one's life.", "https://tolulopeayanfe.bearblog.dev/purpose-driven-life/"],
      ["Effective Public Speaking", "Dale Carnegie", "Public speaking and influencing people."],
      ["Understanding the Purpose and Power of Men", "Dr. Myles Munroe", "A good book on man as he was meant to be."],
      ["The Pyramid Principle", "Barbara Minto", "Writing guidelines and best practices."]
    ],
    "Finance": [
      ["Rich Dad Poor Dad", "Robert Kiyosaki", "Assets, passive income and financial literacy."],
      ["The Psychology of Money", "Morgan Housel", "How behaviour, more than knowledge, shapes financial success."]
    ]
  }
};
