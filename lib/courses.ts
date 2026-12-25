// The Entrepreneurship & Startup Program courses, shown in the "The Courses" row on the home page.
// Content adapted from https://techcaddindia.com/entrepreneurship-and-startup-program#programs
// Each course uses the same shape as a brand, so it opens on the same streaming-style title page.
// Each entry in `sections` becomes one "episode" on the course's page.
import type { Brand, BrandSection } from "./brands";

const PROGRAM_URL = "https://techcaddindia.com/entrepreneurship-and-startup-program";
const ROLE = "ENTREPRENEURSHIP & STARTUP PROGRAM · FOUNDER-LED BY GOURAV GUPTA";

// Program-wide episodes, added to the end of every course.
const PROGRAM_SECTIONS: BrandSection[] = [
  {
    title: "How You'll Learn: No Fixed Syllabus",
    text: [
      "Academic programs follow a rigid syllabus. These courses don't, because every participant arrives with different skills, ambitions and opportunities. Learning is personalised, discussion-driven and focused on execution.",
      "Every session still has learning objectives, practical activities and progress discussions, but the direction adapts to participants' interests, market opportunities and the challenges they face.",
    ],
    items: [
      { label: "Founder-led conversations", text: "drawing on Mr. Gourav Gupta's own experiences, decisions and lessons" },
      { label: "Real-world situations", text: "local shops, service businesses, technology companies and startups" },
      { label: "Your own idea", text: "individual business-idea discussions, not only predefined assignments" },
      { label: "Practical challenges", text: "customer interaction, pitching, pricing, negotiation, market research and business planning" },
      { label: "Learning from failure", text: "why businesses struggle and how setbacks become lessons" },
      { label: "Execution first", text: "moving from ideas and motivation to measurable action" },
      { label: "Mode", text: "Online & offline, PAN India" },
      { label: "Sessions", text: "Morning, afternoon, evening, weekend or live online" },
    ],
  },
  {
    title: "Learn from a Real Entrepreneur",
    text: [
      "Successful entrepreneurs don't always start with money, a family business, investors or resources. Mr. Gourav Gupta started with a skill and determination.",
      "During his engineering studies he drove an autorickshaw to fund his education, which taught him discipline, financial independence, perseverance, and to create opportunities instead of waiting for them.",
      "In 2016 he started techcadd from a small setup, with a vision of practical, career-oriented technical education. In the early days he put up flex banners himself, ran offline marketing and approached prospective students in person.",
      "He grew the business without external investment, built on self-reliance, skill development, calculated risk and continuous growth. These programs share that experience (the knowledge, the challenges, the mistakes and the strategies) that business textbooks cannot teach.",
    ],
  },
  {
    title: "Can You Start Without Investment?",
    text: [
      "A skill-based service business can start with a laptop, an internet connection, technical knowledge and communication skills. A graphic designer offers branding, a developer builds websites for local businesses, an AI enthusiast builds automation, a digital marketer manages social media.",
      "Your skills could be the beginning of your first business. A web developer can build a software company, a graphic designer a creative agency, a digital marketer a marketing company. The difference isn't the technical skill itself; it's recognising its commercial potential.",
    ],
    items: [
      { label: "1. Start with your skill", text: "your knowledge is your first resource" },
      { label: "2. Find a customer problem", text: "a genuine need in the market" },
      { label: "3. Offer a solution", text: "a useful product or service" },
      { label: "4. Earn your first revenue", text: "build trust through delivery" },
      { label: "5. Reinvest and grow", text: "improve your tools, reach and capabilities" },
      { label: "A note of realism", text: "businesses still have expenses, and outside investment can help. The point is to test ideas before making large financial commitments." },
    ],
  },
  {
    title: "Who Can Join & What You Gain",
    text: [
      "You don't need an established business, a startup team, existing customers or a fully developed idea. You need curiosity, commitment, a willingness to learn and the courage to take initiative.",
      "The goal is not just to know about entrepreneurship, but to think, decide and act like an entrepreneur, with the confidence to look beyond traditional careers.",
    ],
    items: [
      { label: "Who can join", text: "college students; B.Tech, BCA, MCA, BBA and MBA students; technical graduates; freelancers; working professionals; creative professionals; aspiring founders; anyone seeking financial independence" },
      { label: "What you gain", text: "entrepreneurial thinking, opportunity identification, customer psychology, sales, marketing, financial management, startup validation, professional communication, leadership and business execution" },
    ],
  },
  {
    title: "Which Course Is Right for You?",
    items: [
      { label: "NextGen Entrepreneur", text: "for future entrepreneurs: mindset, innovation and leadership" },
      { label: "Founder 30", text: "for action-oriented students: a 30-day founder experience" },
      { label: "The Entrepreneur's Playbook", text: "for aspiring business owners: business management and growth" },
      { label: "The AI Startup Playbook", text: "for technology entrepreneurs: AI, automation and innovation" },
      { label: "Pitch to Win", text: "for marketers and entrepreneurs: communication, sales and pitching" },
      { label: "Startup Launchpad", text: "for complete beginners: starting your first business" },
      { label: "From Skill to Startup", text: "for skilled students and professionals: turning a technical skill into income" },
    ],
    text: [
      "Build your future. Don't just apply for it. You don't have to start big, you have to start. Start with a skill, grow with a vision, lead with purpose.",
    ],
  },
];

const course = (c: Omit<Brand, "role">): Brand => ({ ...c, role: ROLE, sections: [...c.sections, ...PROGRAM_SECTIONS] });

export const COURSES: Brand[] = [
  course({
    slug: "nextgen-entrepreneur",
    theme: "spark",
    name: "NextGen Entrepreneur",
    tagline: "Build Today. Lead Tomorrow.",
    mark: "NE",
    colors: ["#ff2e63", "#8a0f35"],
    badge: "NEW",
    category: "Mindset · Leadership",
    description:
      "Develop the mindset of a creator, innovator and future business leader. Learn to spot problems around you and turn them into real opportunities.",
    website: `${PROGRAM_URL}/nextgen-entrepreneur-in-india`,
    sections: [
      {
        title: "About the Course",
        text: [
          "NextGen Entrepreneur introduces entrepreneurial thinking, opportunity identification, innovation, leadership and decision-making.",
          "Students learn to notice the problems in their everyday surroundings and see them the way a founder does: as opportunities waiting to be built.",
          "The objective is simple: move from looking for opportunities to creating them.",
        ],
      },
      {
        title: "Who It's For",
        items: [
          { label: "College students", text: "who want to think beyond a job offer" },
          { label: "Young professionals", text: "curious about building something of their own" },
          { label: "Ambitious beginners", text: "with no prior business experience or capital" },
          { label: "Future business leaders", text: "who want to lead, decide and take ownership" },
        ],
      },
      {
        title: "What You Will Explore",
        items: [
          { label: "Entrepreneurial mindset", text: "how founders think, act and take ownership" },
          { label: "Spotting opportunities", text: "finding business ideas in everyday life" },
          { label: "Customer psychology", text: "understanding demand and what people actually pay for" },
          { label: "Leadership & decisions", text: "making reasoned calls under uncertainty" },
          { label: "Calculated risk", text: "problem-solving without betting everything" },
          { label: "Confidence & independence", text: "building professional self-reliance" },
          { label: "Changing technology", text: "adapting as tools and markets shift" },
          { label: "Beyond employment", text: "thinking in terms of value creation" },
        ],
      },
      {
        title: "What a Founder Sees",
        text: [
          "Problems become opportunities the moment you stop seeing them as inconveniences. Three everyday problems, seen through a founder's eyes:",
        ],
        items: [
          { label: "Students can't find affordable, reliable printing", text: "an online printing service with doorstep delivery" },
          { label: "A restaurant with great food gets few online customers", text: "a digital marketing service to help it reach new diners" },
          { label: "Clothing stores lose enquiries because catalogues are scattered across apps", text: "a simple digital catalogue, tested with one shop first" },
        ],
      },
      {
        title: "Think and Act Like an Entrepreneur",
        text: [
          "An entrepreneur doesn't assume every idea is good. Students observe a market, speak to potential customers and compare the problem with the solutions that already exist.",
          "They weigh how often the problem occurs, who would pay to solve it, and what would make their solution different. Like the clothing-store example: test a simple catalogue with one shop before building an expensive app.",
          "Founder-led discussions practise evaluating opportunities with limited information and explaining the value of a solution, with an emphasis on initiative, adaptability and accountability for decisions.",
        ],
      },
      {
        title: "Recognise Opportunities First",
        text: [
          "A student who commutes daily notices classmates struggling to coordinate shared rides. Another notices a family shop recording its stock twice. Both have found something worth looking at.",
          "Participants learn to separate occasional inconveniences from recurring problems, and to ask who is affected, how often, how they cope today, and whether a better solution would be worth paying for.",
        ],
      },
      {
        title: "Leadership, Confidence & Decisions",
        text: [
          "Leadership here means taking responsibility, keeping commitments and communicating clearly. A student organising a college event sets the audience, roles and budget, and has a fallback ready when a supplier cancels.",
          "Founder discussions cover handling rejection, balancing competing priorities and learning from decisions that fail. Participants practise explaining their reasoning, asking for feedback and changing direction when the evidence says so, never taking risks just to look confident.",
        ],
      },
      {
        title: "The Practical Challenge",
        text: [
          "Every student picks a problem from college, their neighbourhood or a workplace and writes a short opportunity brief. For example, an attendance-and-reminder service for tuition teachers, tested before any app is built.",
          "Peers or prospective users respond to the brief, and the student identifies which assumptions still need evidence.",
        ],
        items: [
          { label: "The customer", text: "who faces the problem" },
          { label: "The inconvenience", text: "what it costs them today" },
          { label: "Existing alternatives", text: "how they cope right now" },
          { label: "A possible solution", text: "what you could offer" },
          { label: "A simple test", text: "the quickest way to check real interest" },
        ],
      },
      {
        title: "What You Walk Away With",
        text: [
          "The habit of observing problems, asking better questions, assessing opportunities and choosing what to pursue for good reasons, whether you go on to start a company, freelance or work inside an organisation.",
        ],
      },
    ],
  }),
  course({
    slug: "founder-30",
    theme: "calendar",
    name: "Founder 30",
    tagline: "30 Days to Think and Build Like a Founder",
    mark: "F30",
    colors: ["#e50914", "#5c0509"],
    badge: "30 DAYS",
    category: "Intensive · Bootcamp",
    description:
      "30 days. A new mindset. The beginning of your entrepreneurial journey. An intensive, experience-driven program on how a founder thinks, works and decides.",
    website: `${PROGRAM_URL}/founder-30-in-india`,
    sections: [
      {
        title: "About the Course",
        text: [
          "Founder 30 is an intensive, hands-on program that takes you through your strengths, market problems, offers, customer outreach and a business roadmap in 30 days.",
          "The goal is to experience the founder's process, not memorise terminology, and to work toward a practical, market-tested business idea within a month.",
        ],
        items: [
          { label: "Duration", text: "30 days" },
          { label: "Format", text: "4 weeks" },
        ],
      },
      {
        title: "Who It's For",
        text: [
          "Students who want to start a business but don't know where to begin, and who are ready to act rather than wait.",
        ],
      },
      {
        title: "Week 1 · Discover & Think",
        text: ["Days 1 to 7. Understand yourself and the world around you before building anything."],
        items: [
          { label: "Your strengths", text: "what you can already offer" },
          { label: "Founder mindset", text: "how entrepreneurs see problems" },
          { label: "Problems around you", text: "observing real pain points" },
          { label: "Opportunities", text: "shortlisting ideas worth testing" },
        ],
      },
      {
        title: "Week 2 · Validate & Plan",
        text: ["Days 8 to 14. Check that the market wants what you have in mind."],
        items: [
          { label: "Customer conversations", text: "talk to potential buyers" },
          { label: "Demand", text: "evaluate whether the need is real" },
          { label: "Competitors", text: "study who already serves the market" },
          { label: "Your offer", text: "shape a clear, sellable offer" },
        ],
      },
      {
        title: "Week 3 · Create & Pitch",
        text: ["Days 15 to 21. Turn the idea into something people can see and buy."],
        items: [
          { label: "Prototype", text: "build a sample product or service" },
          { label: "Selling", text: "practise pitching it" },
          { label: "Identity", text: "create a simple brand" },
          { label: "Outreach", text: "approach your first customers" },
        ],
      },
      {
        title: "Week 4 · Execute & Improve",
        text: [
          "Days 22 to 30. Put it in front of the market and learn from what happens.",
          "This is an illustrative journey: activities evolve with participants' ideas and progress rather than following a fixed syllabus.",
        ],
        items: [
          { label: "Test the offer", text: "run it with real customers" },
          { label: "Feedback", text: "collect honest reactions" },
          { label: "Improve", text: "refine the business model" },
          { label: "Next steps", text: "plan the month ahead" },
        ],
      },
      {
        title: "From Skill to First Income",
        text: ["A skill becomes a service, the service earns revenue, and revenue funds growth. Here's how that can look:"],
        items: [
          { label: "1. The starting point", text: "you know website development but have no money for an office or staff" },
          { label: "2. Find a business", text: "a local gym, salon, restaurant or coaching institute with a weak website" },
          { label: "3. Make the offer", text: "learn its needs, build a sample site, explain the benefits and offer your service" },
          { label: "4. Reinvest", text: "if the first project earns ₹5,000, put part of it into tools, marketing or skills" },
          { label: "5. Grow", text: "over time, several projects become the base of your own web development agency" },
        ],
      },
      {
        title: "From Idea to a First Offer",
        text: [
          "Pick one skill you can use confidently, one specific type of customer and one problem to solve. Founders test their assumptions early instead of perfecting a logo or a name.",
          "A student who builds websites for gyms first interviews gym owners about enquiries, renewals and class bookings, then tests demand with a landing page or a booking demo before building more.",
        ],
      },
      {
        title: "A Founder's Daily Routine",
        text: [
          "A founder's day is customer conversations, product work, follow-ups, cost calculations and learning from feedback. The program helps you fit that around your studies or job: for example, 30 minutes of outreach, 30 minutes on your sample, and time to review responses.",
          "Progress is measured by relevant conversations, questions received and follow-ups completed, not hours worked. Discussions led by Mr. Gupta focus on which actions actually move the idea forward.",
        ],
      },
      {
        title: "Test Before You Invest",
        text: [
          "Thinking of a food-ordering app for the campus canteen? Test it first with a clickable mock-up or a manual ordering trial, with the canteen's permission. Watch how people use it, which features matter and whether they'd pay.",
          "Learn to tell a polite compliment from a buying signal. An enquiry, a demo request or a willingness to try a paid pilot says far more than social-media likes, and negative feedback is valuable too, because it stops you wasting money.",
        ],
      },
      {
        title: "Your Founder Portfolio",
        text: [
          "By day 30 you hold a personal founder portfolio: working documents, not fixed templates. Your idea might change, or you might land a first paid project; both count if they're backed by evidence.",
          "The 30-day format builds momentum and accountability. These are possible learning outcomes, not a promise of a profitable business or compulsory weekly assignments.",
        ],
        items: [
          { label: "Customer segment", text: "who you serve" },
          { label: "Market notes", text: "what customers told you" },
          { label: "Prototype", text: "a sample of your product or service" },
          { label: "Cost & price", text: "your estimated numbers" },
          { label: "Pitch", text: "a short, practised pitch" },
          { label: "Next-month plan", text: "what you do after the program" },
        ],
      },
    ],
  }),
  course({
    slug: "the-entrepreneurs-playbook",
    theme: "chart",
    name: "The Entrepreneur's Playbook",
    tagline: "Learn the Business of Building a Business",
    mark: "EP",
    colors: ["#f5a623", "#8a4b00"],
    category: "Business Management",
    description:
      "Having a business idea is one thing. Knowing how to run a business is another. The practical knowledge to establish, manage and grow a business.",
    website: `${PROGRAM_URL}/the-entrepreneurs-playbook-in-india`,
    sections: [
      {
        title: "About the Course",
        text: [
          "The Entrepreneur's Playbook covers what new founders most often overlook: customer acquisition, pricing, profitability, operations, marketing, team management and financial discipline.",
          "Two cafés can both serve good coffee, yet one is always busier. The difference lies in location, customer experience, pricing, branding, running costs, marketing and retention, and that's what this course teaches.",
          "The objective is to build a business that is financially responsible, customer-focused and sustainable.",
        ],
      },
      {
        title: "Who It's For",
        items: [
          { label: "Aspiring entrepreneurs", text: "preparing to launch" },
          { label: "Freelancers", text: "ready to run their work like a business" },
          { label: "Small business owners", text: "who want stronger foundations" },
          { label: "Business learners", text: "interested in management" },
        ],
      },
      {
        title: "What You Will Explore",
        items: [
          { label: "Business models", text: "how a business earns its revenue" },
          { label: "Pricing & negotiation", text: "charging what your work is worth" },
          { label: "Profit & cash flow", text: "expenses, margins and money in hand" },
          { label: "Customers", text: "acquisition and retention" },
          { label: "Sales & marketing", text: "getting and keeping attention" },
          { label: "Bootstrapping", text: "growing through reinvestment" },
          { label: "Teams", text: "hiring, delegation and management" },
          { label: "Ethics", text: "honest customer relationships" },
          { label: "Systems", text: "processes for sustainable growth" },
          { label: "Failure", text: "learning from what goes wrong" },
        ],
      },
      {
        title: "How Business Finances Work",
        text: [
          "A graphic designer earns ₹30,000 a month but spends ₹25,000 on software, outsourcing, advertising and running costs. That leaves ₹5,000 before other expenses and taxes. Revenue alone isn't enough; costs, cash flow and profit are what matter.",
          "Operating surplus is revenue minus expenses. Operating margin is that surplus divided by revenue, times 100. (Hypothetical figures, excluding taxes and unlisted costs.)",
        ],
        items: [
          { label: "Monthly revenue", text: "₹30,000" },
          { label: "Monthly expenses", text: "₹25,000" },
          { label: "Operating surplus", text: "₹5,000" },
          { label: "Operating margin", text: "16.7%" },
        ],
      },
      {
        title: "Everyday Business Decisions",
        text: [
          "A digital marketing freelancer with three clients spends the whole week on messages and unlimited revisions. The fix might be clear service packages, revision limits, better workflows or bringing in support.",
          "Other decisions you'll work through: a one-time fee or a monthly retainer, when to ask for an advance, how to estimate a project's cost and how to handle late payments.",
          "A business can be profitable and still lack the cash to pay its bills on time. The aim is a business that runs reliably, treated as one connected system of sales, delivery, finance and customer relationships.",
        ],
      },
      {
        title: "A Model Customers Will Pay For",
        text: [
          "A web developer might charge per project, sell annual maintenance or offer a monthly package. Each option changes the customer relationship, the workload and how predictable revenue is.",
          "Students compare familiar models (gym memberships, per-service repair shops, monthly tuition fees) and ask: does the customer get enough value to come back, which costs rise with each sale, and can the owner deliver consistently?",
        ],
      },
      {
        title: "Cash Flow, Retention & Systems",
        text: [
          "An agency invoices ₹60,000 but has received only ₹25,000, while salaries and bills are due. Payment terms and a cash reserve keep a business alive.",
          "Repeat customers cost less than new ones: a salon that records appointments accurately keeps people coming back. Simple systems (an onboarding checklist, a delivery process, a feedback routine) prevent avoidable mistakes.",
        ],
      },
      {
        title: "Grow Responsibly",
        text: [
          "Founder-led discussions cover when to hire, whether to raise marketing spend and what to do when a new service doesn't sell. One scenario: an owner wants a second location before the first has stable demand and reliable operations. What evidence would support or challenge that decision?",
          "The approach is disciplined experimentation and responsible reinvestment, not expansion for its own sake.",
        ],
      },
      {
        title: "What You Walk Away With",
        text: [
          "A practical management toolkit for evaluating pricing, monitoring your key numbers, improving customer experience, assigning responsibilities and making informed growth decisions.",
        ],
      },
    ],
  }),
  course({
    slug: "the-ai-startup-playbook",
    theme: "circuit",
    name: "The AI Startup Playbook",
    tagline: "AI-Driven Startup Strategies",
    mark: "AI",
    colors: ["#2ecc71", "#0e6b3a"],
    badge: "TRENDING",
    category: "AI · Startups",
    description:
      "Build smarter businesses using the power of Artificial Intelligence. Use AI as a business-building capability, not just a productivity tool.",
    website: `${PROGRAM_URL}/the-ai-startup-playbook-in-india`,
    sections: [
      {
        title: "About the Course",
        text: [
          "The AI Startup Playbook sits at the intersection of AI, entrepreneurship, automation and business innovation.",
          "It covers finding AI-powered opportunities, developing intelligent products, improving productivity and removing repetitive work, so that AI becomes a way to build a business rather than only a tool to use.",
        ],
      },
      {
        title: "Who It's For",
        items: [
          { label: "Technology students", text: "who want to build with AI" },
          { label: "AI enthusiasts", text: "looking for real business uses" },
          { label: "Developers", text: "ready to ship AI products" },
          { label: "Automation consultants", text: "in the making" },
          { label: "Tech entrepreneurs", text: "of the future" },
        ],
      },
      {
        title: "What You Will Explore",
        items: [
          { label: "AI opportunities", text: "where AI creates real business value" },
          { label: "Generative AI", text: "for entrepreneurs" },
          { label: "AI agents", text: "and intelligent automation" },
          { label: "AI products & services", text: "business models built on AI" },
          { label: "Rapid prototyping", text: "MVP development" },
          { label: "Marketing & support", text: "AI-powered customer experience" },
          { label: "SME automation", text: "workflow automation for small businesses" },
          { label: "Monetisation", text: "how AI startups earn" },
          { label: "Responsible AI", text: "and data privacy" },
          { label: "Scaling", text: "growing through technology" },
        ],
      },
      {
        title: "From Problem to Revenue",
        text: [
          "A coaching institute gets dozens of enquiries a day over its website and WhatsApp. An AI enquiry assistant could answer common questions (batch timings, admissions), collect a caller's number, and hand complex questions, like eligibility after a gap year, to a counsellor.",
          "The same idea works for restaurants, salons, real estate agencies and hospitals, with privacy safeguards and human oversight.",
        ],
        items: [
          { label: "1. The problem", text: "repetitive customer enquiries" },
          { label: "2. The AI solution", text: "an AI assistant plus workflow automation" },
          { label: "3. The value", text: "faster responses, less manual work" },
          { label: "4. The revenue model", text: "setup fees or ongoing service plans" },
        ],
      },
      {
        title: "From Demo to Business-Ready",
        text: [
          "A small retailer prepares daily sales reports by hand. An AI workflow could collect authorised sales data, write a summary and flag unusual changes for the owner. First measure what the manual process costs, then test whether automation is genuinely better.",
          "You'll build a minimum viable product (MVP), a small working version that proves the key benefit, and compare its costs (AI usage, hosting, maintenance, human review) with the value to the customer before setting a price.",
          "And you'll ask the hard questions: is AI needed at all, how are wrong outputs handled, what customer data is processed, and when should a human take over?",
        ],
      },
      {
        title: "Business Models Beyond Chatbots",
        text: [
          "AI businesses can be workflow consulting for small businesses, a specialised software product, or automation added to an existing service. A clothing wholesaler converting supplier catalogues into product listings by hand could use a workflow that drafts descriptions and categories for staff to approve, keeping human judgement in the loop.",
          "Compare a one-time implementation, a support contract and a recurring subscription against willingness to pay, ongoing model and hosting costs, onboarding complexity and support needs. The goal is a commercially meaningful solution, not just an \"AI\" label.",
        ],
      },
      {
        title: "Tools You May Use",
        text: ["Depending on each business idea and its requirements, participants work with tools such as:"],
        items: [
          { label: "ChatGPT & Gemini", text: "generative AI assistants" },
          { label: "AI APIs", text: "to build AI into products" },
          { label: "n8n & Make", text: "workflow automation" },
          { label: "Python", text: "custom logic and integrations" },
          { label: "No-code platforms", text: "for fast prototypes" },
        ],
      },
      {
        title: "Build and Measure a Pilot",
        text: [
          "Take a business that gets 50 routine enquiries a day. Pilot with a limited set of approved FAQs and fictional or authorised test data, with a clear handover to a human.",
          "If supervising the AI takes longer than the original task, its value is limited. If it reliably handles simple requests and frees staff for complex ones, it may be worth developing further.",
        ],
        items: [
          { label: "Accuracy", text: "are the answers right?" },
          { label: "Uncertainty", text: "does it recognise what it doesn't know?" },
          { label: "Speed", text: "how fast does it respond?" },
          { label: "Handover", text: "do hard cases reach a human smoothly?" },
          { label: "Cost", text: "manual process vs automated workflow" },
        ],
      },
      {
        title: "Responsible AI & Customer Trust",
        text: [
          "AI can give wrong answers, extract the wrong details or behave differently after a model update. Safeguards include access controls, testing with representative examples, human approvals and a clear way to report problems.",
          "Personal or confidential customer data should only be used with permission and proper protection.",
        ],
      },
      {
        title: "What You Walk Away With",
        text: ["A prototype plan for your own AI product."],
        items: [
          { label: "Intended user", text: "who it serves" },
          { label: "Defined task", text: "exactly what it does" },
          { label: "Quality measure", text: "how you know it works" },
          { label: "Operating costs", text: "what it costs to run" },
          { label: "Failure handling", text: "what happens when it gets it wrong" },
        ],
      },
    ],
  }),
  course({
    slug: "pitch-to-win",
    theme: "spotlight",
    name: "Pitch to Win",
    tagline: "Startup Pitching and Presentations",
    mark: "P2W",
    colors: ["#9b59ff", "#3d1580"],
    category: "Communication · Sales",
    description:
      "A great idea deserves a great presentation. Communicate clearly, capture attention, build trust and present your solution with confidence.",
    website: `${PROGRAM_URL}/pitch-to-win-in-india`,
    sections: [
      {
        title: "About the Course",
        text: [
          "A strong product or idea can be ignored if it's communicated poorly. Pitch to Win teaches you to help people understand your value, remember your idea and act on it.",
          "Pitching isn't only for investors. It happens in ads, sales calls, client meetings, job interviews, proposals and every introduction you make.",
        ],
      },
      {
        title: "Who It's For",
        items: [
          { label: "Entrepreneurs", text: "pitching customers and investors" },
          { label: "Digital marketers", text: "writing hooks and ads" },
          { label: "Freelancers", text: "winning clients" },
          { label: "Sales professionals", text: "closing deals" },
          { label: "Content creators", text: "holding attention" },
          { label: "Students", text: "building communication skills" },
        ],
      },
      {
        title: "What You Will Explore",
        items: [
          { label: "Opening hooks", text: "winning the first seconds" },
          { label: "Audience psychology", text: "what makes people listen" },
          { label: "Storytelling", text: "making ideas memorable" },
          { label: "Elevator pitches", text: "your idea in 30 seconds" },
          { label: "Pitch decks", text: "structuring a startup presentation" },
          { label: "Customers & investors", text: "presenting to both" },
          { label: "Sales pitches", text: "client presentations" },
          { label: "Ad messaging", text: "digital marketing hooks" },
          { label: "Public speaking", text: "voice and body language" },
          { label: "Objections", text: "handling pushback" },
          { label: "Persuasion", text: "and negotiation" },
          { label: "Call to action", text: "closing with a clear next step" },
        ],
      },
      {
        title: "The First Two Seconds",
        text: [
          "An Instagram ad has one or two seconds to stop the scroll. A generic \"Welcome to our company\" loses them. A question like \"Getting views but no customers?\" holds them. Same service, different framing.",
          "The same applies to a startup pitch: lead with the customer's problem, not an introduction about yourself.",
        ],
      },
      {
        title: "Weak Pitch vs Strong Pitch",
        text: [
          "Selling web development to a local business owner? The ordinary pitch lists technical skills: HTML, CSS, JavaScript, React.",
          "The business-focused pitch says: right now your customers have to call to check your services and prices. A website would let them explore everything and send an enquiry, even when you're closed.",
        ],
      },
      {
        title: "Pitch for Every Audience",
        text: [
          "A useful pitch flows from problem to solution to benefit, then credible evidence, then the next step. A salon ad might open with \"Party-ready look this weekend?\" before showing its services; the hook should connect to the offer and never promise something misleading.",
          "The next step depends on who's listening. A customer books a demo, a partner discusses collaboration, an investor reviews the market and the financial assumptions.",
          "Take a digital stock-management service. To a shopkeeper, it's about tracking items and avoiding duplicate entries; to a technology partner, integration and support; to an investor, target customers, revenue model and evidence of demand. Mr. Gupta guides you in adapting a pitch without overstating what the business can deliver.",
        ],
      },
      {
        title: "From Hook to Sales Message",
        text: [
          "A hook is only the opening. An ad for an appointment-booking website might open with \"Still booking customers by phone?\", show a customer picking a time online, and close with \"See how online booking works.\"",
          "Compare different openings for the same offer (a question, a relatable situation, a product demo), pick the clearest one for your audience, and let feedback and campaign data guide you.",
        ],
      },
      {
        title: "Presenting & Handling Objections",
        text: [
          "A pitch is a conversation, not a memorised speech. When someone says \"It's too expensive\", ask what they're comparing it with, explain what's included, and consider offering a smaller pilot.",
          "If you can't answer a question, say so and follow up accurately rather than inventing an answer. Answer honestly, swap jargon for customer benefits, and sound confident without exaggerating results.",
        ],
        items: [
          { label: "Video hook", text: "a two-second attention grabber" },
          { label: "Elevator pitch", text: "a 30-second introduction" },
          { label: "Business presentation", text: "a longer structured talk" },
          { label: "Sales demo", text: "a short live demonstration" },
          { label: "Pitch deck", text: "a structured startup deck" },
          { label: "Feedback on", text: "clarity, pace, relevance, evidence, body language and the closing request" },
        ],
      },
      {
        title: "What You Walk Away With",
        text: ["The ability to communicate value clearly in the everyday situations where business is actually won."],
      },
    ],
  }),
  course({
    slug: "startup-launchpad",
    theme: "rocket",
    name: "Startup Launchpad",
    tagline: "Your First Step Towards Entrepreneurship",
    mark: "SL",
    colors: ["#3fa9f5", "#123f8a"],
    category: "Beginner · Launch",
    description:
      "Stop waiting for the perfect opportunity. Start creating one. A beginner's program on starting small with the skills and resources you already have.",
    website: `${PROGRAM_URL}/startup-launchpad-in-india`,
    sections: [
      {
        title: "About the Course",
        text: [
          "Startup Launchpad is built for people who are interested in starting a business but have little entrepreneurship knowledge.",
          "It shows how a business can begin with small steps using existing skills and resources, and helps you move from uncertainty to your first practical steps.",
        ],
      },
      {
        title: "Who It's For",
        items: [
          { label: "Beginners", text: "starting from zero" },
          { label: "College students", text: "exploring their options" },
          { label: "Recent graduates", text: "considering self-employment" },
          { label: "First-time founders", text: "exploring business for the first time" },
        ],
      },
      {
        title: "What You Will Explore",
        items: [
          { label: "Your potential", text: "discovering the entrepreneur in you" },
          { label: "Startup ideas", text: "finding practical ones" },
          { label: "Local markets", text: "opportunities close to home" },
          { label: "Target customers", text: "knowing who you serve" },
          { label: "Validation", text: "testing ideas before investing" },
          { label: "Limited resources", text: "starting lean" },
          { label: "First offer", text: "developing a product or service" },
          { label: "Business identity", text: "a basic brand" },
          { label: "First customers", text: "how to approach them" },
          { label: "Roadmap", text: "an actionable startup plan" },
          { label: "Common mistakes", text: "and how to avoid them" },
        ],
      },
      {
        title: "From Skill to First Client",
        text: [
          "A college student who knows video editing notices that gyms, restaurants, clothing stores and real estate businesses all need social-media reels.",
          "They make sample videos, approach owners, offer service packages and build a portfolio. Later they partner with photographers, designers and other editors, and the work can grow into a creative content agency.",
        ],
      },
      {
        title: "Don't Overcomplicate the Start",
        text: [
          "Beginners often have several ideas and can't choose. Compare them on your existing skills, customer demand, starting cost, available time and whether you can deliver reliably.",
          "A graphic designer offers café menu designs: makes a few samples, talks to café owners, runs one small paid project and adjusts, all before spending on advertising or an office.",
          "You'll also cover professional communication, a written project scope, delivery commitments, payment arrangements and applicable business requirements, so you avoid the avoidable mistakes.",
        ],
      },
      {
        title: "What Can You Offer Today?",
        text: [
          "This is for people who have never called themselves entrepreneurs. Maybe you can organise events, use computer applications well or explain difficult topics simply. That's a starting point.",
          "You'll take stock of your skills, tools, time and contacts. A spreadsheet-savvy student helps a tutor track attendance and fees; a photographer offers product photos to a local retailer. The aim is realistic opportunities, not impressive-sounding ideas that need resources you don't have.",
        ],
      },
      {
        title: "Your First Customer",
        text: [
          "Build early credibility honestly: create a relevant sample, like a festival post for a fictional business, rather than claiming client work you haven't done.",
          "Approach customers respectfully, ask about their needs, prepare a simple quotation and agree on a limited pilot. Use a written scope, realistic timelines and transparent pricing. After delivery, ask for honest feedback and permission to show the work in your portfolio.",
        ],
      },
      {
        title: "Launch Checklist & Roadmap",
        text: [
          "A practical launch can start with one service, one customer group and one repeatable way to receive enquiries. Before taking paid work, think about basic tools, a small spending cap, payment arrangements, record keeping, and any registration, tax or licensing duties.",
          "Avoid the classic early mistakes: spending on branding before testing demand, accepting work beyond your skills and promising unrealistic deadlines.",
        ],
        items: [
          { label: "Outreach plan", text: "who you contact first" },
          { label: "Sample offer", text: "what you sell" },
          { label: "Basic costs", text: "what it takes to start" },
          { label: "Progress review", text: "how you track what's working" },
        ],
      },
    ],
  }),
  course({
    slug: "from-skill-to-startup",
    theme: "stairs",
    name: "From Skill to Startup",
    tagline: "Turning Technical Skills into a Business",
    mark: "S2S",
    colors: ["#00c2b8", "#05544f"],
    category: "Skills · Freelancing",
    description:
      "Don't just learn a skill. Learn how to build a business around it. Bridge the gap between learning a skill and earning from it independently.",
    website: `${PROGRAM_URL}/from-skill-to-startup-in-india`,
    sections: [
      {
        title: "About the Course",
        text: [
          "From Skill to Startup is for students and professionals with technical, creative or digital skills who have not yet found a way to earn from them independently.",
          "It builds on the skills techcadd teaches (software development, AI, digital marketing, data analytics, graphic design, CAD/CAM and cybersecurity) and shows how to build a sustainable business around them.",
        ],
      },
      {
        title: "Who It's For",
        items: [
          { label: "Technical students", text: "with a skill to monetise" },
          { label: "Freelancers", text: "ready to grow" },
          { label: "Developers & designers", text: "who want their own clients" },
          { label: "Digital marketers", text: "building an agency" },
          { label: "Working professionals", text: "planning a side business" },
        ],
      },
      {
        title: "What You Will Explore",
        items: [
          { label: "Commercial value", text: "what your skill is worth" },
          { label: "Your niche", text: "choosing who to serve" },
          { label: "Services", text: "turning knowledge into offers" },
          { label: "Packages & pricing", text: "how to charge" },
          { label: "Portfolio", text: "proof of your work" },
          { label: "First clients", text: "where to find them" },
          { label: "Freelancer vs founder", text: "knowing the difference" },
          { label: "Solutions over tools", text: "selling outcomes" },
          { label: "Recurring revenue", text: "income that repeats" },
          { label: "Growing up", text: "from freelancer to business owner" },
          { label: "Team & systems", text: "building something that scales" },
        ],
      },
      {
        title: "Your Skill, Your Business",
        items: [
          { label: "Web Development", text: "Website development agency" },
          { label: "Full Stack Development", text: "Software development company" },
          { label: "Artificial Intelligence", text: "AI solutions company" },
          { label: "AI Agents & Automation", text: "Business automation agency" },
          { label: "Digital Marketing", text: "Digital marketing agency" },
          { label: "Graphic Designing", text: "Branding and creative design studio" },
          { label: "Video Editing", text: "Content production agency" },
          { label: "Data Analytics", text: "Business analytics consultancy" },
          { label: "Cybersecurity", text: "Authorised security consulting services" },
          { label: "CAD/CAM", text: "Engineering design consultancy" },
          { label: "UI/UX Designing", text: "Product design studio" },
          { label: "Cloud Computing", text: "Cloud implementation and consulting" },
          { label: "WordPress", text: "Website development and maintenance agency" },
          { label: "Python Programming", text: "Automation and software solutions business" },
        ],
      },
      {
        title: "From Knowing a Tool to Solving a Problem",
        text: [
          "Someone who has completed a data analytics course (Excel, SQL, Power BI) notices a local retailer keeping sales records by hand, with no idea which products sell, which months earn most or where costs leak.",
          "They build an interactive dashboard, then offer the same service to other businesses. That's the shift from \"someone who knows Power BI\" to \"someone who uses Power BI to solve business problems\".",
        ],
      },
      {
        title: "Turn a Skill into a Repeatable Service",
        text: [
          "A CAD/CAM student could prepare technical drawings or 3D models for small manufacturers, within their competence and any professional requirements. The first step is understanding the customer's specifications, turnaround expectations and quality standards.",
          "As demand grows, so do repeatable workflows, referrals, maintenance contracts and collaborations. You'll learn when growth is justified, when to turn down unsuitable work, and how to keep quality high as responsibilities increase.",
        ],
        items: [
          { label: "Deliverables", text: "what the customer receives" },
          { label: "Timeline", text: "when it's delivered" },
          { label: "Revisions", text: "how many are included" },
          { label: "Price", text: "what it costs" },
          { label: "Responsibilities", text: "what each side commits to" },
        ],
      },
      {
        title: "Sell the Outcome, Not the Tools",
        text: [
          "Customers buy outcomes: a website that makes information easy to find, a report that supports decisions, a design that communicates clearly, automation that removes manual effort.",
          "A Python developer who can read spreadsheets doesn't advertise \"Python programming services\". They help wholesalers merge weekly stock files into a single report, after understanding the current process, the result expected and the data permissions involved.",
        ],
      },
      {
        title: "Portfolio, Packages & Pricing",
        text: [
          "A portfolio explains the problem, your approach and the result, not a list of tools or certificates. A web developer builds a demo site for a fictional clinic with services, contact details and appointment requests; a data analyst builds a dashboard on public or synthetic retail data and explains which decisions it supports.",
          "A service package lists deliverables, exclusions, estimated effort, revisions and support. Pricing weighs your time, software costs, complexity and customer value. Start with a small, well-defined project rather than unlimited work at an unsustainable fee. Written agreements and honest descriptions of your experience build credibility.",
        ],
      },
      {
        title: "From Projects to a Business",
        text: [
          "Once regular work arrives, the challenge is delivering without doing every task yourself. A designer creates standard onboarding questions and templates; a developer documents deployment and maintenance; a marketer builds a consistent client-reporting process.",
          "Founder discussions cover when to reinvest earnings in better tools, when to collaborate and when demand justifies hiring, along with recurring services like maintenance, reporting and support, as long as customers keep getting value.",
        ],
      },
      {
        title: "What You Walk Away With",
        text: [
          "A clear path from one technical skill to a defined service, and from that service to a business once demand supports it.",
        ],
      },
    ],
  }),
];

export const getCourse = (slug: string) => COURSES.find((c) => c.slug === slug);
