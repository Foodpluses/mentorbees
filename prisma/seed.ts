import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const skills = [
  "Mobile Testing",
  "Software Development Lifecycle",
  "Software Test Life Cycle",
  "SQL Testing",
  "System Integration Testing",
  "TDD",
  "TestNG",
  "Unit Testing",
  "UNIX Testing",
  "Usability Testing",
  "User Acceptance Testing",
  "V-Model",
  "Waterfall",
  "Web Services",
  "Web Testing",
  "Webdriver",
  "White box Testing",
  "Agile Testing",
  "API Testing",
  "Automation Testing",
  "BDD",
  "Big Data Testing",
  "Continuous Integration Testing",
  "Database Testing",
  "DevOps",
  "Load Testing",
  "Performance Testing",
  "RAD",
  "SCRUM",
  "Security Testing",
];

const technologies = [
  "Appium",
  "Application Lifecycle Management",
  "Bugzilla",
  "Jira",
  "JMeter",
  "Loadrunner",
  "Oracle",
  "Postman",
  "QTP",
  "Quality Center",
  "Ranorex",
  "RestAPI",
  "Selenium",
  "Soap UI",
  "SQL Server",
  "SSMS",
  "Test Complete",
  "Test Rail",
  "Toad",
  "UFT",
  "Unix",
  "Watir",
];

const industries = [
  "Advertising",
  "Agriculture, Forestry & Fishing",
  "Call Centre & Customer Services",
  "Community & Sport",
  "Construction & Civil Engineering",
  "Consulting & Corporate Strategy",
  "Defence, Military & Armed Forces",
  "Education",
  "Engineering",
  "Entertainment",
  "Finance, Accounting & Banking",
  "Food & Hospitality",
  "Healthcare & Medical",
  "HR & Recruitment",
  "IT & Telecommunications",
  "Legal",
  "Manufacturing",
  "Media",
  "Mining, Energy, Oil & Gas",
  "Office & Administration",
  "Real Estate & Property",
  "Retail & Consumer Products",
  "Sales & Marketing",
  "Science, Biotech & Pharmaceuticals",
  "Self Employment",
  "Trades & Services",
  "Transport & Logistics",
  "Travel & Tourism",
];

const certifications = [
  "ISTQB Foundation",
  "ISTQB Intermediate",
  "ISTQB Advance",
  "ISTQB Agile Tester",
  "CSTE",
  "OCA",
  "OCP",
  "PRINCE 2",
  "AWS",
  "6 Sigma",
  "SAP",
  "ALM/QC Certified",
  "QTP Certified",
  "SCRUM Master",
];

async function main() {
  for (const name of skills) {
    await prisma.skill.upsert({ where: { name }, update: {}, create: { name } });
  }
  for (const name of technologies) {
    await prisma.technology.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  for (const name of industries) {
    await prisma.industry.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  for (const name of certifications) {
    await prisma.certification.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  const plans = [
    {
      slug: "freemium",
      name: "Freemium",
      description:
        "Complimentary sessions exposing you to the perks of joining Mentorbees.",
      monthlyPrice: 0,
      biAnnualPrice: 0,
      isFree: true,
      sortOrder: 1,
      accentColor: "#2F6FED",
      interviewSessions: 1,
      projectSessions: 1,
      assessmentSessions: 1,
      features: [
        "1 Interview Q&A session",
        "1 Live work project presentation",
        "1 Pre-interview task review",
        "Lifetime access to company interview questions",
        "1 job-spec review before interview",
        "1 job application assist",
        "1 on-the-job support session",
        "Apply on your behalf up to 90/week",
      ],
    },
    {
      slug: "medium",
      name: "Medium",
      description:
        "For those looking to apply for jobs immediately after training.",
      monthlyPrice: 15.99,
      biAnnualPrice: 79.99,
      sortOrder: 2,
      accentColor: "#C9A227",
      interviewSessions: 2,
      projectSessions: 2,
      assessmentSessions: 2,
      features: [
        "2 Interview Q&A sessions",
        "2 Live work project presentations",
        "2 Pre-interview task reviews",
        "Lifetime access to company interview questions",
        "1 job-spec review before interview",
        "1 job application assist",
        "1 on-the-job support session",
        "Apply on your behalf up to 90/week",
      ],
    },
    {
      slug: "premium",
      name: "Premium",
      description:
        "For those seeking more coaching before interviews and applications.",
      monthlyPrice: 22.99,
      biAnnualPrice: 119.99,
      sortOrder: 3,
      accentColor: "#8B3A3A",
      interviewSessions: 3,
      projectSessions: 3,
      assessmentSessions: 3,
      features: [
        "3 Interview Q&A sessions",
        "3 Live work project presentations",
        "3 Pre-interview task reviews",
        "Lifetime access to company interview questions",
        "1 job-spec review before interview",
        "1 job application assist",
        "1 on-the-job support session",
        "Apply on your behalf up to 90/week",
      ],
    },
    {
      slug: "optimum",
      name: "Optimum",
      description:
        "For those already in roles who want to bounce back stronger.",
      monthlyPrice: 33.99,
      biAnnualPrice: 179.99,
      sortOrder: 4,
      accentColor: "#2F6B4F",
      interviewSessions: 5,
      projectSessions: 5,
      assessmentSessions: 5,
      features: [
        "4/5 Interview Q&A sessions",
        "4/5 Live work project presentations",
        "4/5 Pre-interview task reviews",
        "Lifetime access to company interview questions",
        "1 job-spec review before interview",
        "1 job application assist",
        "1 on-the-job support session",
        "Apply on your behalf up to 90/week",
      ],
    },
  ];

  for (const plan of plans) {
    await prisma.plan.upsert({
      where: { slug: plan.slug },
      update: plan,
      create: plan,
    });
  }

  const programs = [
    {
      slug: "interview-qa",
      title: "Common Interview Q & A",
      eyebrow: "Weekly practice",
      summary:
        "Weekly practice with mentors who break down real software testing interview questions.",
      duration: "1hr weekly",
      coverImage: "/brand/photos/session.jpg",
      heroImage: "/brand/photos/session.jpg",
      audience:
        "Mentees preparing for QA, SDET, and software testing interviews who want confident, structured answers.",
      highlights: [
        "Live panel-style questioning with hiring-experienced mentors",
        "Strategic answer frameworks for common testing topics",
        "Direct feedback on tone, clarity, and interview presence",
      ],
      outcomes: [
        "A reusable bank of strong interview answers",
        "Clear gaps to close before your next screen",
        "Less imposter syndrome under pressure",
      ],
      ctaLabel: "Book interview practice",
      isFeatured: true,
      sortOrder: 1,
      body: `## Why this track exists
Interviewing is a skill and it needs practicing. Going through the motions of an interview helps build confidence and eliminate imposter syndrome.

## How sessions run
In this 1hr weekly session, mentors with hiring experience act as technical interviewers and break down standard software testing questions you are likely to face.

## What mentors focus on
You get feedback on the best answers to give, what to improve in your knowledge, how to answer strategically, and how to avoid answers or behaviours that put hiring managers off.`,
    },
    {
      slug: "live-project-demo",
      title: "Live Project Demo",
      eyebrow: "Inside real delivery",
      summary:
        "Sit with a mentor as they walk through a real live work project they shipped.",
      duration: "1hr weekly",
      coverImage: "/brand/photos/session-2.jpg",
      heroImage: "/brand/photos/session-2.jpg",
      audience:
        "Career switchers and mid-level engineers who want an inside view of real production work.",
      highlights: [
        "Walkthroughs of shipped platforms and production stacks",
        "Architecture, tooling, and testing trade-offs explained live",
        "A realistic picture of a day working on the project",
      ],
      outcomes: [
        "Concrete examples to discuss in interviews",
        "Clarity on tools and practices used in industry",
        "A sharper sense of the roles you want next",
      ],
      ctaLabel: "Join a project demo",
      isFeatured: true,
      sortOrder: 2,
      body: `## Why this track exists
Learning in-demand skills alone is daunting. A mentor who has shipped the work can give you the inside view you need.

## How sessions run
In this 1hr weekly session, a mentor shows you around a real live work project — architecture, tested functionality, tools used, challenges faced, and a typical day on the team.

## Examples you may see
From API testing on a Cash ISA/PEP product to Appium mobile automation on a Wealth Management System — the demos mirror real delivery, not toy tutorials.`,
    },
    {
      slug: "assessment-prep",
      title: "Pre Interview Assessment Prep",
      eyebrow: "Before you submit",
      summary:
        "Review real pre-employment assessments with a mentor before you submit.",
      duration: "30min weekly",
      coverImage: "/brand/photos/session-3.jpg",
      heroImage: "/brand/photos/session-3.jpg",
      audience:
        "Candidates facing take-home tests, coding assessments, or pre-screen questionnaires.",
      highlights: [
        "Review of realistic pre-employment assessment patterns",
        "Weekly 30-minute guided practice",
        "On-demand 1:1 when a deadline is urgent",
      ],
      outcomes: [
        "Stronger submissions before the deadline",
        "Fewer blind spots in assessment formats",
        "A mentor to sanity-check your approach",
      ],
      ctaLabel: "Prep an assessment",
      isFeatured: true,
      sortOrder: 3,
      body: `## Why this track exists
Pre-employment assessments help employers spot candidates with the right disposition and potential — and they trip up good people who prepare alone.

## How sessions run
You get a 30-minute weekly session where a mentor reviews typical live pre-interview assessment questions with you.

## When you need speed
Book an on-demand 1:1 if you have an urgent submission. A mentor sits with you to review and help you strengthen solutions before you send them.`,
    },
    {
      slug: "interview-coaching",
      title: "Pre Interview Coaching",
      eyebrow: "On-demand polish",
      summary:
        "On-demand mock interviews and job-spec reviews with actionable feedback.",
      duration: "On demand",
      coverImage: "/brand/photos/mentor.jpg",
      heroImage: "/brand/photos/mentor.jpg",
      audience:
        "Mentees with upcoming interviews who need role-specific mocks and job-spec reviews.",
      highlights: [
        "Mock interviews tailored to the industry interviewing you",
        "Job-spec review with an experienced pair of eyes",
        "Actionable feedback you can apply the same week",
      ],
      outcomes: [
        "Sharper answers mapped to the role",
        "Fewer surprises in the real interview",
        "A clear improvement plan after each mock",
      ],
      ctaLabel: "Book mock coaching",
      isFeatured: false,
      sortOrder: 4,
      body: `## Why this track exists
Big interviews need rehearsal that matches the company and role — not generic practice.

## How sessions run
A mentor acts as technical interviewer, reviews your job specs, asks targeted questions, and evaluates your replies.

## What you leave with
Actionable, detailed feedback to up-level your interview skills before the real conversation.`,
    },
    {
      slug: "job-application-assist",
      title: "Job Application Assist",
      eyebrow: "ATS-ready applications",
      summary:
        "ATS-ready applications handled with you — or on your behalf.",
      duration: "Ongoing",
      coverImage: "/brand/photos/pricing.jpg",
      heroImage: "/brand/photos/pricing.jpg",
      audience:
        "Mentees who want stronger applications without losing hours to forms and ATS formatting.",
      highlights: [
        "Application support tailored to recruiter ATS criteria",
        "CV and form alignment to each role",
        "Optional hands-on help completing applications",
      ],
      outcomes: [
        "Cleaner, more targeted applications",
        "Higher confidence clicking submit",
        "Time back for interview prep",
      ],
      ctaLabel: "Get application help",
      isFeatured: false,
      sortOrder: 5,
      body: `## Why this track exists
Application forms are often the first hurdle. Weak ATS formatting can stop a strong candidate before the interview stage.

## How support works
A Mentorbees staff member can guide — or take on — your application process, tailoring your CV to each role’s requirements so it meets recruiter tracking systems.`,
    },
    {
      slug: "company-interview-qa",
      title: "Company's Interview Q and A",
      eyebrow: "Company-specific prep",
      summary:
        "Lifetime access to industry and company-specific interview question banks.",
      duration: "Lifetime access",
      coverImage: "/brand/photos/hero.jpg",
      heroImage: "/brand/photos/hero.jpg",
      audience:
        "Members who want company-aware interview questions across industries and organisation types.",
      highlights: [
        "Industry-specific question banks",
        "Guidance on how answers change by company type",
        "Lifetime member access as content grows",
      ],
      outcomes: [
        "Familiarity with multinational and sector-specific styles",
        "Better answers for finance, public sector, and tech orgs",
        "A lasting reference library for every application cycle",
      ],
      ctaLabel: "Browse question banks",
      isFeatured: false,
      sortOrder: 6,
      body: `## Why this track exists
Generic interview lists miss how culture and company type shape questions.

## What you unlock
As a member you get industry-specific interview questions and guidance on how each can be answered for the company you are applying to.

## Coverage
Sample company-specific questions span multinationals, financial firms, global organisations, the public sector, and more.`,
    },
  ];

  for (const program of programs) {
    await prisma.sessionProgram.upsert({
      where: { slug: program.slug },
      update: program,
      create: program,
    });
  }

  const passwordHash = await bcrypt.hash("Password123!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@mentorbees.com" },
    update: {},
    create: {
      email: "admin@mentorbees.com",
      passwordHash,
      firstName: "Site",
      lastName: "Admin",
      role: Role.ADMIN,
      country: "United Kingdom",
    },
  });

  const apiSkill = await prisma.skill.findUniqueOrThrow({
    where: { name: "API Testing" },
  });
  const autoSkill = await prisma.skill.findUniqueOrThrow({
    where: { name: "Automation Testing" },
  });
  const stlc = await prisma.skill.findUniqueOrThrow({
    where: { name: "Software Test Life Cycle" },
  });
  const selenium = await prisma.technology.findUniqueOrThrow({
    where: { name: "Selenium" },
  });
  const jira = await prisma.technology.findUniqueOrThrow({
    where: { name: "Jira" },
  });
  const postman = await prisma.technology.findUniqueOrThrow({
    where: { name: "Postman" },
  });
  const itIndustry = await prisma.industry.findUniqueOrThrow({
    where: { name: "IT & Telecommunications" },
  });
  const finance = await prisma.industry.findUniqueOrThrow({
    where: { name: "Finance, Accounting & Banking" },
  });
  const istqb = await prisma.certification.findUniqueOrThrow({
    where: { name: "ISTQB Foundation" },
  });

  const mentors = [
    {
      email: "steve.a@mentorbees.com",
      firstName: "Steve",
      lastName: "A",
      designation: "QA Manager",
      townCity: "Bexley",
      country: "United Kingdom",
      hourlyRate: 35,
      yearsExperience: 8,
      bio: "4+ years as a System and Functional tester with a career concentration in Software and Web Testing. Efficient across all stages of the software test life cycle.",
      skills: [stlc, autoSkill],
      technologies: [jira, selenium],
      industries: [itIndustry, finance],
      certifications: [istqb],
      isFeatured: true,
    },
    {
      email: "steve.m@mentorbees.com",
      firstName: "Steve",
      lastName: "M",
      designation: "Test Manager",
      townCity: "Bexley",
      country: "United Kingdom",
      hourlyRate: 50,
      yearsExperience: 10,
      bio: "Experienced Test Manager focused on enterprise delivery, escalations, and deploying quality practices across authorised environments.",
      skills: [stlc, apiSkill],
      technologies: [jira, postman],
      industries: [itIndustry],
      certifications: [istqb],
      isFeatured: true,
    },
    {
      email: "dibya@mentorbees.com",
      firstName: "Dibyajyoti",
      lastName: "P",
      designation: "Software Developer",
      townCity: "Kendrapara",
      country: "India",
      hourlyRate: 25,
      yearsExperience: 5,
      bio: "Passionate software developer with over 5 years of experience designing, developing, and maintaining web applications. Mentors on API and automation testing.",
      skills: [apiSkill, autoSkill],
      technologies: [selenium, postman],
      industries: [itIndustry],
      certifications: [istqb],
      isFeatured: true,
    },
  ];

  for (const mentor of mentors) {
    const user = await prisma.user.upsert({
      where: { email: mentor.email },
      update: {},
      create: {
        email: mentor.email,
        passwordHash,
        firstName: mentor.firstName,
        lastName: mentor.lastName,
        role: Role.MENTOR,
        townCity: mentor.townCity,
        country: mentor.country,
        currency: "GBP",
      },
    });

    await prisma.mentorProfile.upsert({
      where: { userId: user.id },
      update: {
        designation: mentor.designation,
        bio: mentor.bio,
        hourlyRate: mentor.hourlyRate,
        yearsExperience: mentor.yearsExperience,
        isFeatured: mentor.isFeatured,
        isApproved: true,
        availability: "Weekday evenings & weekends",
        skills: { set: mentor.skills.map((s) => ({ id: s.id })) },
        technologies: { set: mentor.technologies.map((t) => ({ id: t.id })) },
        industries: { set: mentor.industries.map((i) => ({ id: i.id })) },
        certifications: {
          set: mentor.certifications.map((c) => ({ id: c.id })),
        },
      },
      create: {
        userId: user.id,
        designation: mentor.designation,
        bio: mentor.bio,
        hourlyRate: mentor.hourlyRate,
        yearsExperience: mentor.yearsExperience,
        isFeatured: mentor.isFeatured,
        isApproved: true,
        availability: "Weekday evenings & weekends",
        skills: { connect: mentor.skills.map((s) => ({ id: s.id })) },
        technologies: {
          connect: mentor.technologies.map((t) => ({ id: t.id })),
        },
        industries: { connect: mentor.industries.map((i) => ({ id: i.id })) },
        certifications: {
          connect: mentor.certifications.map((c) => ({ id: c.id })),
        },
      },
    });
  }

  const mentee = await prisma.user.upsert({
    where: { email: "mentee@mentorbees.com" },
    update: {},
    create: {
      email: "mentee@mentorbees.com",
      passwordHash,
      firstName: "Meshack",
      lastName: "O",
      role: Role.MENTEE,
      townCity: "London",
      country: "United Kingdom",
      menteeProfile: {
        create: {
          bio: "Looking for help preparing for QA interviews and assessments.",
          skills: { connect: [{ id: apiSkill.id }] },
          technologies: { connect: [{ id: postman.id }] },
        },
      },
    },
  });

  const freemium = await prisma.plan.findUniqueOrThrow({
    where: { slug: "freemium" },
  });

  const existingSub = await prisma.subscription.findFirst({
    where: { userId: mentee.id },
  });
  if (!existingSub) {
    const trialEnds = new Date();
    trialEnds.setDate(trialEnds.getDate() + 7);
    await prisma.subscription.create({
      data: {
        userId: mentee.id,
        planId: freemium.id,
        status: "TRIALING",
        trialEndsAt: trialEnds,
        currentPeriodEnd: trialEnds,
      },
    });
  }

  const hrIndustry = await prisma.industry.findUniqueOrThrow({
    where: { name: "HR & Recruitment" },
  });
  const communityIndustry = await prisma.industry.findUniqueOrThrow({
    where: { name: "Community & Sport" },
  });
  const steveA = await prisma.user.findUniqueOrThrow({
    where: { email: "steve.a@mentorbees.com" },
  });

  const jobPosts = [
    {
      title: "I am Meshack. I need help with a registration user story",
      description:
        "I need help. User Story 2: As a conference attendee, I want to be able to register online, so that registration is simple and paperless. Looking for acceptance criteria and test ideas.",
      postedById: mentee.id,
      industryId: hrIndustry.id,
      skillId: apiSkill.id,
    },
    {
      title: "Testing Notification",
      description: "Need guidance reviewing a notification testing scenario.",
      postedById: steveA.id,
      industryId: communityIndustry.id,
      skillId: autoSkill.id,
    },
    {
      title: "New Notification 2",
      description: "Follow-up help request on notification coverage and edge cases.",
      postedById: steveA.id,
      industryId: communityIndustry.id,
      skillId: stlc.id,
    },
  ];

  for (const post of jobPosts) {
    const existing = await prisma.jobPost.findFirst({
      where: { title: post.title },
    });
    if (!existing) {
      await prisma.jobPost.create({
        data: {
          title: post.title,
          description: post.description,
          postedById: post.postedById,
          industries: { connect: [{ id: post.industryId }] },
          skills: { connect: [{ id: post.skillId }] },
        },
      });
    }
  }

  await prisma.blogPost.upsert({
    where: { slug: "python-docker-practices" },
    update: {},
    create: {
      slug: "python-docker-practices",
      title: "What is Python Docker? Know New Ways to Use Python with Docker",
      excerpt:
        "By using Python with Docker, a lot of time can be saved and resources can be used efficiently.",
      content:
        "Docker helps package Python applications with their dependencies so mentors and mentees can reproduce environments consistently during project demos and assessments.",
      publishedAt: new Date("2023-04-06"),
      authorId: admin.id,
    },
  });

  await prisma.blogPost.upsert({
    where: { slug: "aws-lambda-best-practices" },
    update: {},
    create: {
      slug: "aws-lambda-best-practices",
      title: "AWS Lambda — Best Practices",
      excerpt:
        "After years of developing Lambda scripts, here are the best practices we follow.",
      content:
        "From creating serverless applications to pipelining tasks, these practices help mentees prepare for cloud-focused interview conversations.",
      publishedAt: new Date("2023-04-06"),
      authorId: admin.id,
    },
  });

  const companyDefs = [
    {
      name: "JP Morgan",
      slug: "jp-morgan",
      industry: "Finance, Accounting & Banking",
      website: "https://www.jpmorgan.com",
    },
    {
      name: "CGI",
      slug: "cgi",
      industry: "IT & Telecommunications",
      website: "https://www.cgi.com",
    },
    {
      name: "JAC Computer Service",
      slug: "jac-computer-service",
      industry: "IT & Telecommunications",
    },
    {
      name: "Barclays",
      slug: "barclays",
      industry: "Finance, Accounting & Banking",
      website: "https://www.barclays.co.uk",
    },
    {
      name: "NHS Digital",
      slug: "nhs-digital",
      industry: "Healthcare & Medical",
    },
    {
      name: "BBC",
      slug: "bbc",
      industry: "Media",
      website: "https://www.bbc.co.uk",
    },
    {
      name: "Deloitte",
      slug: "deloitte",
      industry: "Consulting & Corporate Strategy",
      website: "https://www.deloitte.com",
    },
    {
      name: "Amazon",
      slug: "amazon",
      industry: "IT & Telecommunications",
      website: "https://www.amazon.com",
    },
    {
      name: "Tesco",
      slug: "tesco",
      industry: "Retail & Consumer Products",
    },
    {
      name: "BAE Systems",
      slug: "bae-systems",
      industry: "Defence, Military & Armed Forces",
    },
  ];

  const companies = [];
  for (const def of companyDefs) {
    const industry = await prisma.industry.findUnique({
      where: { name: def.industry },
    });
    const company = await prisma.company.upsert({
      where: { slug: def.slug },
      update: {
        name: def.name,
        website: def.website,
        industryId: industry?.id,
      },
      create: {
        name: def.name,
        slug: def.slug,
        website: def.website,
        industryId: industry?.id,
      },
    });
    companies.push(company);
  }

  const bySlug = Object.fromEntries(companies.map((c) => [c.slug, c]));

  const interviewSeeds = [
    {
      companySlug: "cgi",
      title: "QA process walkthrough",
      prompt:
        "Walk us through how you would test a registration user story from requirements to sign-off.",
      sampleAnswer:
        "Clarify acceptance criteria, map happy path and negative cases, draft test data, automate smoke where stable, and report with reproducible steps.",
      interviewDate: new Date("2022-06-07"),
      uploadedAt: new Date("2022-07-26"),
      extraDetailsLocked: true,
    },
    {
      companySlug: "jp-morgan",
      title: "Risk of flaky automation",
      prompt:
        "How do you diagnose and reduce flaky UI automation in a regulated environment?",
      sampleAnswer:
        "Isolate environment vs assertion issues, add waits on conditions not sleeps, quarantine flakes with owners, and gate merges on stable smoke only.",
      interviewDate: new Date("2023-03-12"),
      uploadedAt: new Date("2023-03-20"),
      extraDetailsLocked: false,
    },
    {
      companySlug: "amazon",
      title: "API contract testing",
      prompt: "When would you choose contract tests over end-to-end UI tests?",
      sampleAnswer:
        "Prefer contracts for service boundaries and fast feedback; keep a thin E2E set for critical journeys that span UI and payments.",
      interviewDate: new Date("2023-09-01"),
      uploadedAt: new Date("2023-09-10"),
      extraDetailsLocked: true,
    },
    {
      companySlug: "barclays",
      title: "Accessibility checks",
      prompt: "How do you include accessibility in a sprint without blocking delivery?",
      sampleAnswer:
        "Bake axe/lint into CI for regressions, manual keyboard/screen-reader checks on new flows, and track WCAG issues as product debt with priority.",
      interviewDate: new Date("2022-11-15"),
      uploadedAt: new Date("2022-11-22"),
      extraDetailsLocked: true,
    },
    {
      companySlug: "deloitte",
      title: "Stakeholder demos",
      prompt: "How do you prepare a live project demo for a non-technical stakeholder?",
      sampleAnswer:
        "Script the narrative around outcomes, freeze a known-good build, rehearse failure recovery, and keep a fallback recording.",
      interviewDate: new Date("2024-01-08"),
      uploadedAt: new Date("2024-01-14"),
      extraDetailsLocked: false,
    },
  ];

  for (const item of interviewSeeds) {
    const company = bySlug[item.companySlug];
    if (!company) continue;
    const existing = await prisma.interviewQuestion.findFirst({
      where: { companyId: company.id, title: item.title },
    });
    if (!existing) {
      await prisma.interviewQuestion.create({
        data: {
          companyId: company.id,
          title: item.title,
          prompt: item.prompt,
          sampleAnswer: item.sampleAnswer,
          interviewDate: item.interviewDate,
          uploadedAt: item.uploadedAt,
          extraDetailsLocked: item.extraDetailsLocked,
        },
      });
    }
  }

  await prisma.siteSetting.upsert({
    where: { key: "payments.config" },
    update: {},
    create: {
      key: "payments.config",
      value: JSON.stringify({
        enabled: false,
        activeProvider: "STRIPE",
        mode: "TEST",
        stripe: {
          test: { publishableKey: "", secretKey: "", webhookSecret: "" },
          live: { publishableKey: "", secretKey: "", webhookSecret: "" },
        },
        paystack: {
          test: { publicKey: "", secretKey: "" },
          live: { publicKey: "", secretKey: "" },
        },
      }),
    },
  });

  await prisma.siteSetting.upsert({
    where: { key: "smtp.config" },
    update: {},
    create: {
      key: "smtp.config",
      value: JSON.stringify({
        enabled: false,
        host: "",
        port: 587,
        secure: false,
        user: "",
        password: "",
        fromName: "Mentorbees",
        fromEmail: "",
      }),
    },
  });

  await prisma.siteSetting.upsert({
    where: { key: "app.config" },
    update: {},
    create: {
      key: "app.config",
      value: JSON.stringify({
        otpEnabled: true,
        otpTtlMinutes: 10,
        supportEmail: "help@mentorbees.com",
        siteName: "Mentorbees",
      }),
    },
  });


  const steveMentor = await prisma.user.findUniqueOrThrow({
    where: { email: "steve.a@mentorbees.com" },
    include: { mentorProfile: true },
  });

  if (steveMentor.mentorProfile) {
    const slots = [
      { weekday: 1, startTime: "18:00", endTime: "20:00" },
      { weekday: 3, startTime: "18:00", endTime: "20:00" },
      { weekday: 6, startTime: "10:00", endTime: "13:00" },
    ];
    for (const slot of slots) {
      await prisma.mentorAvailability.upsert({
        where: {
          mentorProfileId_weekday_startTime_endTime: {
            mentorProfileId: steveMentor.mentorProfile.id,
            weekday: slot.weekday,
            startTime: slot.startTime,
            endTime: slot.endTime,
          },
        },
        update: {},
        create: {
          mentorProfileId: steveMentor.mentorProfile.id,
          ...slot,
        },
      });
    }
  }

  const existingBooking = await prisma.booking.findFirst({
    where: { menteeId: mentee.id, mentorId: steveMentor.id },
  });
  if (!existingBooking) {
    const starts = new Date();
    starts.setDate(starts.getDate() + 2);
    starts.setHours(18, 0, 0, 0);
    const ends = new Date(starts);
    ends.setHours(19, 0, 0, 0);
    await prisma.booking.create({
      data: {
        menteeId: mentee.id,
        mentorId: steveMentor.id,
        title: "Interview Q&A practice",
        notes: "Focus on API testing scenarios.",
        startsAt: starts,
        endsAt: ends,
        status: "PENDING",
      },
    });
    const acceptedStart = new Date();
    acceptedStart.setDate(acceptedStart.getDate() + 5);
    acceptedStart.setHours(10, 0, 0, 0);
    const acceptedEnd = new Date(acceptedStart);
    acceptedEnd.setHours(11, 0, 0, 0);
    await prisma.booking.create({
      data: {
        menteeId: mentee.id,
        mentorId: steveMentor.id,
        title: "Live project walkthrough",
        startsAt: acceptedStart,
        endsAt: acceptedEnd,
        status: "ACCEPTED",
      },
    });
  }

  const resourceCount = await prisma.mentorResource.count({
    where: { mentorId: steveMentor.id },
  });
  if (resourceCount === 0) {
    await prisma.mentorResource.createMany({
      data: [
        {
          mentorId: steveMentor.id,
          title: "ISTQB foundation cheat sheet",
          kind: "link",
          url: "https://www.istqb.org",
          notes: "Quick revision for foundation-level interviews.",
        },
        {
          mentorId: steveMentor.id,
          title: "API testing checklist",
          kind: "doc",
          url: "https://learning.mentorbees.com/api-checklist",
          notes: "Status codes, contracts, and negative cases.",
        },
      ],
    });
  }

  const payoutCount = await prisma.mentorPayout.count({
    where: { mentorId: steveMentor.id },
  });
  if (payoutCount === 0) {
    await prisma.mentorPayout.createMany({
      data: [
        {
          mentorId: steveMentor.id,
          amountCents: 12500,
          currency: "USD",
          status: "PAID",
          periodLabel: "Nov 2026",
          paidAt: new Date("2026-11-28"),
        },
        {
          mentorId: steveMentor.id,
          amountCents: 9800,
          currency: "USD",
          status: "PENDING",
          periodLabel: "Dec 2026",
        },
      ],
    });
  }

  console.log("Seed complete.");
  console.log("Admin: admin@mentorbees.com / Password123!");
  console.log("Mentee: mentee@mentorbees.com / Password123!");
  console.log("Mentor: steve.a@mentorbees.com / Password123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
