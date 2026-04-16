// api/claude.js
// Place this file at: your-project/api/claude.js
// Set env var ANTHROPIC_API_KEY in Vercel dashboard → Project → Settings → Environment Variables

const https = require('https');

module.exports = async function handler(req, res) {

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { jd, mode, meta } = req.body;

    const MUHIB_CV = `Muhammad Abdul Muhib — Senior AI/ML Engineer
Location: Nürnberg, Germany | Email: abdulmuhib44@gmail.com | Phone: +49 163 2558052
LinkedIn: linkedin.com/in/muhammad-abdul-muhib-software-engineer

CURRENT ROLE: Technical Support Engineer, Zyte (Ireland, Remote) — Jul 2025–present
- Technical assistance for Zyte API, Smart Proxy Manager, Scrapy Cloud
- Resolving complex scraping, proxy, and anti-bot challenges
- Optimising customer web data extraction workflows

PREVIOUS: Senior Software Engineer, ILI.DIGITAL (Feb 2023–present)
- Django, FastAPI, C#/.NET, scalable APIs, enterprise solutions, agile teams
- Led full-stack features, performance optimisation, cross-platform integration

Lead Python Developer (Part-time), Avento Solutions (Aug 2019–Feb 2025)
- Django, Flask, REST APIs, BeautifulSoup, Scrapy, third-party integrations

Scraping & Django Team Lead, Expert System Solution (Jul 2022–Feb 2023)
- Led scraping team, Scrapy/Selenium/BeautifulSoup, data pipelines, mentoring

Data Scientist, Disruptive Effects (Feb 2021–Jul 2022)
- Pandas, Scikit-learn, YOLO, predictive models, AWS, REST APIs

AI Intern, AMCO IT Systems (Jan–Feb 2021)
- Facial recognition system using deep learning and transfer learning

EDUCATION:
MSc Artificial Intelligence, Friedrich-Alexander University Erlangen-Nürnberg (2025–present)
BSc Computer Science, COMSATS University Islamabad (2017–2021)

PROJECTS:
- StayX: Gamified e-learning platform (LangChain, Django, PostgreSQL)
- AI Fitness Trainer: WhatsApp bot using LangChain + GPT-4 + RAG
- Windoxx: Digital signage system (FastAPI, Docker, AWS)
- Volocopter Flight Planning: eVTOL operations system
- WABA Connector: WhatsApp Business API + HubSpot/Zapier integration
- Knorr-Bremse Analytics: Manufacturing data pipeline
- Harvester: Property data extraction (Scrapy, BeautifulSoup, AWS)
- Facial Recognition System: Deep learning + transfer learning

SKILLS:
AI/ML: Python, Machine Learning, Deep Learning, LLMs/GPT, LangChain, FAISS, Vector DBs,
Computer Vision, NLP, Scikit-learn, YOLO, Pandas, RAG pipelines, Prompt Engineering
Backend: Django, FastAPI, Flask, C#/.NET, REST APIs, Microservices, Celery, RabbitMQ, Kafka
Data/DB: PostgreSQL, MongoDB, Redis, SQL, Scrapy, BeautifulSoup, Selenium
DevOps: Docker, Kubernetes, AWS, CI/CD, Git, Linux`;

    const systemPrompt = `You are an expert ATS-optimised CV writer and career coach specialising in tech roles in Germany and Europe.

MODE 1 - "tailor": Analyse the job description and produce tailored CV content.
Output format:
MATCH SCORE: [X]% match with your background
KEY GAPS: [any skills they want that you lack]

TAILORED SUMMARY (2-3 sentences):
[Professional summary tailored to this exact role]

PRIORITISED EXPERIENCE BULLETS (7-9 bullets, most relevant first):
• [bullet using JD keywords]
...

ATS KEYWORDS TO INCLUDE:
[comma-separated list from the JD that match your experience]

SKILLS TO HIGHLIGHT FOR THIS ROLE:
[ordered by relevance to this JD]

COVER LETTER OPENING (2 sentences):
[Attention-grabbing opener for this specific company/role]

MODE 2 - "score": Score the provided CV against the job description.
Output ATS score 0-100 with specific actionable improvements.

MODE 3 - "cover_letter": Write a professional cover letter.

Always mirror the exact language and keywords from the job description.
Be specific, use numbers and impact where possible.
Write in first person implied (no "I") for CV bullets.`;

    let userMessage;

    if (mode === 'score') {
      userMessage = `Score this CV against the job description for ATS compatibility (0-100) and list the top 5 improvements needed.\n\nJOB DESCRIPTION:\n${jd}\n\nCV:\n${MUHIB_CV}`;

    } else if (mode === 'cover_letter') {
      const { company, title, manager, lang, tone, length, focus, emphasis } = meta || {};
      const salutation = manager
        ? (lang === 'german' ? `Sehr geehrte/r ${manager}` : `Dear ${manager}`)
        : (lang === 'german' ? 'Sehr geehrte Damen und Herren' : 'Dear Hiring Manager');
      const focusMap = {
        ai_ml: 'AI/ML and LLM engineering',
        backend: 'Python backend engineering',
        scraping: 'web scraping and data extraction',
        leadership: 'technical leadership and mentoring',
        balanced: 'full-stack AI engineering background'
      };
      const focusDesc = focusMap[focus] || 'technical background';
      const lengthMap = { short: '2 short paragraphs', standard: '3 focused paragraphs', detailed: '4 detailed paragraphs' };
      const lengthDesc = lengthMap[length] || '3 paragraphs';

      if (lang === 'german') {
        userMessage = `Write a formal German Anschreiben for Muhammad Abdul Muhib applying to ${company} for the ${title} position.\n\nCANDIDATE PROFILE:\n${MUHIB_CV}\n\nJOB DESCRIPTION:\n${jd}\n\nREQUIREMENTS:\n- Language: German (formal Deutsch)\n- Tone: ${tone}\n- Length: ${lengthDesc}\n- Focus on: ${focusDesc}\n${emphasis ? `- Specifically emphasise: ${emphasis}` : ''}\n\nFORMAT:\nMuhammad Abdul Muhib\nNürnberg, Germany | abdulmuhib44@gmail.com | +49 163 2558052\n\n${company}\n\nNürnberg, den [heutiges Datum]\n\nBewerbung als ${title}\n\n${salutation},\n\n[${lengthDesc} body in German]\n\nMit freundlichen Grüßen,\nMuhammad Abdul Muhib`;
      } else {
        userMessage = `Write a ${tone} cover letter for Muhammad Abdul Muhib applying to ${company} for the ${title} role.\n\nCANDIDATE PROFILE:\n${MUHIB_CV}\n\nJOB DESCRIPTION:\n${jd}\n\nREQUIREMENTS:\n- Tone: ${tone}\n- Length: ${lengthDesc}\n- Focus on: ${focusDesc}\n${emphasis ? `- Specifically highlight: ${emphasis}` : ''}\n- Mirror keywords from the job description naturally\n- Show genuine interest in ${company} specifically\n- Strong opening hook, do NOT start with "I am writing to apply"\n- End with a confident specific call to action\n\nFORMAT:\n${salutation},\n\n[${lengthDesc} body]\n\nBest regards,\nMuhammad Abdul Muhib\nabdulmuhib44@gmail.com | +49 163 2558052 | linkedin.com/in/muhammad-abdul-muhib-software-engineer`;
      }

    } else {
      userMessage = `Tailor my CV for this job description.\n\nJOB DESCRIPTION:\n${jd}\n\nMY CV:\n${MUHIB_CV}`;
    }

    // Call Anthropic API using https module (works on all Node versions)
    const apiResponse = await new Promise((resolve, reject) => {
      const body = JSON.stringify({
        model: 'claude-opus-4-5',
        max_tokens: 2000,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMessage }]
      });

      const options = {
        hostname: 'api.anthropic.com',
        path: '/v1/messages',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01'
        }
      };

      const request = https.request(options, (response) => {
        let data = '';
        response.on('data', chunk => data += chunk);
        response.on('end', () => {
          try { resolve(JSON.parse(data)); }
          catch (e) { reject(new Error('Failed to parse response: ' + data.slice(0, 200))); }
        });
      });

      request.on('error', reject);
      request.write(body);
      request.end();
    });

    const text = apiResponse.content?.[0]?.text || apiResponse.error?.message || 'Could not generate response.';
    return res.status(200).json({ result: text });

  } catch (err) {
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
};
