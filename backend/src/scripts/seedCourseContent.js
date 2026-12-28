// Seeds the real "Spoken English" course content (study materials + quizzes)
// grounded in the session decks and worksheets in backend/seed-content/.
//
// What it does:
//   1. Uploads every file in backend/seed-content/ to Cloudinary and creates
//      a StudyMaterial document for it (category = "Session N" / "Worksheets").
//   2. Creates one published Quiz per session (1, 2, 3, 4, 5, 7), each mixing
//      mcq / fill_blank / matching questions drawn from that session's actual
//      teaching content.
//   3. Posts one announcement letting students know the materials are live.
//
// Requirements before running:
//   - MONGODB_URI, CLOUDINARY_* set in backend/.env
//   - At least one faculty account that has been approved by the admin
//     (run seed:admin first, log in as admin, approve a faculty account —
//     or set SEED_FACULTY_EMAIL below to target a specific one).
//
// Usage: npm run seed:course
import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import streamifier from "streamifier";
import cloudinary from "../config/cloudinary.js";
import User from "../models/User.js";
import StudyMaterial from "../models/StudyMaterial.js";
import Quiz from "../models/Quiz.js";
import Announcement from "../models/Announcement.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONTENT_DIR = path.join(__dirname, "..", "..", "seed-content");

function uploadFileToCloudinary(filePath, resourceType) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: resourceType, folder: "bootcamp-materials" },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    streamifier.createReadStream(fs.readFileSync(filePath)).pipe(stream);
  });
}

// ---------------------------------------------------------------------------
// Study materials: every file in seed-content/, mapped to a title/category.
// ---------------------------------------------------------------------------
const MATERIALS = [
  {
    file: "Session_1.pptx",
    title: "Session 1 — Confidence & the Hindi–English Bridge",
    description: "Ground rules, the listen-notice-imitate-speak-improve loop, and strategies for staying in the conversation when you get stuck.",
    category: "Session 1",
  },
  {
    file: "Session_2.pptx",
    title: "Session 2 — Grammar I: The Architecture of English",
    description: "Sentence anatomy, nouns/pronouns/articles, verb forms (V1/V2/V3), helping verbs, modals, and connectors — with Hindi-English mapping throughout.",
    category: "Session 2",
  },
  {
    file: "Session_3.pptx",
    title: "Session 3 — Grammar II: Tenses, Meaning & Voice",
    description: "All 12 tenses with their patterns and Hindi clues, plus active-to-passive voice transformation across every tense.",
    category: "Session 3",
  },
  {
    file: "Session_4.pptx",
    title: "Session 4 — Conversational Fluency",
    description: "Activating passive vocabulary, useful collocations (make a decision, take responsibility...), sentence frames, and the 3-2-1 speaking technique.",
    category: "Session 4",
  },
  {
    file: "Session_5.pptx",
    title: "Session 5 — Real-World Communication",
    description: "The PREP and STAR frameworks, professional self-introductions, disagreeing respectfully, and explaining technical ideas simply.",
    category: "Session 5",
  },
  {
    file: "Session_7_Special_Pronunciation_Professional.pptx",
    title: "Special Session 7 — Pronunciation & Professional English",
    description: "V/W and other sound contrasts, word stress, schwa, American English basics, reading official documents, and professional email writing.",
    category: "Session 7",
  },
  {
    file: "Worksheet_02.pdf",
    title: "Worksheet 2 — Grammar I: Sentence Building",
    description: "Verb forms, sentence completion, Hindi-to-English translation and error correction practice for Session 2.",
    category: "Worksheets",
  },
  {
    file: "Worksheet_03.pdf",
    title: "Worksheet 3 — Grammar II: Tenses and Voice",
    description: "Tense choice, translation, active-to-passive transformation and error correction practice for Session 3.",
    category: "Worksheets",
  },
  {
    file: "Worksheet_04.pdf",
    title: "Worksheet 4 — Conversational Fluency: Patterns and Phrases",
    description: "Collocation practice, translation, English-to-English substitution and natural-response practice for Session 4.",
    category: "Worksheets",
  },
  {
    file: "Worksheet_05.pdf",
    title: "Worksheet 5 — Real-World Communication",
    description: "Professional rewrites, translation, PREP/STAR structured responses and real-world situational practice for Session 5.",
    category: "Worksheets",
  },
  {
    file: "Worksheet_07.pdf",
    title: "Worksheet 7 — Pronunciation & American English",
    description: "Pronunciation drills, informal-speech decoding, notice/clause reading and professional email drafting for Special Session 7.",
    category: "Worksheets",
  },
];

// ---------------------------------------------------------------------------
// Quizzes: one per session, grounded in that session's actual content.
// ---------------------------------------------------------------------------
const QUIZZES = [
  {
    title: "Session 1 Quiz — Confidence & the Hindi–English Bridge",
    description: "Checks understanding of Session 1: building confidence, the learning loop, and strategies for staying in a conversation.",
    questions: [
      {
        type: "mcq",
        questionText: "Which statement best reflects Session 1's view of learning English?",
        options: [
          "Intelligence is measured by how well you speak English.",
          "English is a skill that improves through repeated use.",
          "You must translate word-for-word to speak correctly.",
          "Grammar perfection is required before you can speak.",
        ],
        correctAnswer: "English is a skill that improves through repeated use.",
        points: 1,
      },
      {
        type: "fill_blank",
        questionText: "Complete the ground rule: \"Speak clearly, not ______.\"",
        correctAnswer: "perfectly",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "Which of these is NOT one of Session 1's five ground rules?",
        options: [
          "Meaning first, accuracy improves through practice",
          "No laughing at anyone's English",
          "Use long, impressive sentences",
          "Complete the thought before asking for correction",
        ],
        correctAnswer: "Use long, impressive sentences",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "What is the correct order of the learning loop taught in Session 1?",
        options: [
          "Speak \u2192 listen \u2192 notice \u2192 imitate \u2192 improve",
          "Listen \u2192 notice \u2192 imitate \u2192 speak \u2192 improve",
          "Imitate \u2192 listen \u2192 speak \u2192 notice \u2192 improve",
          "Notice \u2192 speak \u2192 listen \u2192 imitate \u2192 improve",
        ],
        correctAnswer: "Listen \u2192 notice \u2192 imitate \u2192 speak \u2192 improve",
        points: 1,
      },
      {
        type: "fill_blank",
        questionText: "मुझे अंग्रेज़ी बोलने में डर लगता है। \u2192 I ______ nervous about speaking English. (one word)",
        correctAnswer: "feel",
        points: 1,
      },
      {
        type: "matching",
        questionText: "Match each idea to the English expression Session 1 teaches for it.",
        pairs: [
          { prompt: "It is okay to make a mistake", answer: "No one will laugh at you for an error" },
          { prompt: "Asking someone to repeat themselves", answer: "Could you explain that again?" },
          { prompt: "Forgetting a word mid-sentence", answer: "I cannot remember the right word" },
        ],
        points: 2,
      },
      {
        type: "mcq",
        questionText: "When you forget a word like \"microscope\" mid-conversation, Session 1 teaches you to:",
        options: [
          "Stop talking until you remember",
          "Describe its purpose or function instead",
          "Switch entirely to Hindi",
          "Apologise and end the conversation",
        ],
        correctAnswer: "Describe its purpose or function instead",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "What should you do instead of stopping the conversation when you get stuck for a word?",
        options: [
          "Use \"Let me think for a moment\" and describe the word",
          "Immediately switch to Hindi",
          "End the conversation politely",
          "Repeat the last sentence loudly",
        ],
        correctAnswer: "Use \"Let me think for a moment\" and describe the word",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "Session 1 suggests building speaking confidence by:",
        options: [
          "Jumping straight into long speeches with strangers",
          "Starting with a friendly partner and gradually increasing speaking time",
          "Avoiding practice until you feel fully ready",
          "Memorising long speeches word for word",
        ],
        correctAnswer: "Starting with a friendly partner and gradually increasing speaking time",
        points: 1,
      },
    ],
  },
  {
    title: "Session 2 Quiz — Grammar I: The Architecture of English",
    description: "Checks understanding of Session 2: sentence anatomy, verb forms, helping verbs, modals, and connectors.",
    questions: [
      {
        type: "mcq",
        questionText: "In \"The students solved the problem quickly,\" what part of speech is \"quickly\"?",
        options: ["Adjective", "Adverb", "Preposition", "Conjunction"],
        correctAnswer: "Adverb",
        points: 1,
      },
      {
        type: "fill_blank",
        questionText: "The V2 (past simple) form of \"speak\" is ______.",
        correctAnswer: "spoke",
        points: 1,
      },
      {
        type: "matching",
        questionText: "Match each V1 (base verb) to its correct V2 (past simple) form.",
        pairs: [
          { prompt: "go", answer: "went" },
          { prompt: "eat", answer: "ate" },
          { prompt: "write", answer: "wrote" },
          { prompt: "catch", answer: "caught" },
        ],
        points: 2,
      },
      {
        type: "mcq",
        questionText: "Which sentence is correct?",
        options: [
          "He gave me an advice.",
          "He gave me some advice.",
          "He gave me advices.",
          "He gave me a advice.",
        ],
        correctAnswer: "He gave me some advice.",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "Choose the correctly formed question.",
        options: [
          "Does she teach English?",
          "Does she teaches English?",
          "She does teach English?",
          "Teach she English?",
        ],
        correctAnswer: "Does she teach English?",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "What is wrong with \"The students is ready.\"?",
        options: [
          "Wrong tense",
          "Subject-verb agreement — should be \"are\"",
          "Wrong article",
          "Wrong preposition",
        ],
        correctAnswer: "Subject-verb agreement — should be \"are\"",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "Which modal expresses prohibition (something is not allowed)?",
        options: ["can", "should", "must not", "might"],
        correctAnswer: "must not",
        points: 1,
      },
      {
        type: "fill_blank",
        questionText: "\"He is good ______ mathematics.\" (preposition)",
        correctAnswer: "at",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "Choose the correct form: \"I enjoy ______ spiritual books.\"",
        options: ["read", "to read", "reading", "reads"],
        correctAnswer: "reading",
        points: 1,
      },
      {
        type: "matching",
        questionText: "Match each connector to the function it expresses.",
        pairs: [
          { prompt: "although", answer: "contrast" },
          { prompt: "because", answer: "reason" },
          { prompt: "if", answer: "condition" },
          { prompt: "so", answer: "result" },
        ],
        points: 2,
      },
      {
        type: "mcq",
        questionText: "Correct the sentence: \"Myself Ravi.\"",
        options: [
          "My name is Ravi.",
          "Myself is Ravi.",
          "I am Ravi myself.",
          "Ravi myself.",
        ],
        correctAnswer: "My name is Ravi.",
        points: 1,
      },
    ],
  },
  {
    title: "Session 3 Quiz — Grammar II: Tenses, Meaning & Voice",
    description: "Checks understanding of Session 3: the 12 tense patterns and active-to-passive voice transformation.",
    questions: [
      {
        type: "mcq",
        questionText: "Which tense pattern is used for a habit, fact or routine?",
        options: [
          "S + V1 / V1-s(es)",
          "S + am/is/are + V-ing",
          "S + have/has + V3",
          "S + was/were + V-ing",
        ],
        correctAnswer: "S + V1 / V1-s(es)",
        points: 1,
      },
      {
        type: "fill_blank",
        questionText: "\"She ______ (study) every evening.\" (present simple, third person)",
        correctAnswer: "studies",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "Which tense is used in \"I am reading a book now\"?",
        options: ["Present simple", "Present continuous", "Present perfect", "Past continuous"],
        correctAnswer: "Present continuous",
        points: 1,
      },
      {
        type: "fill_blank",
        questionText: "\"I have ______ (complete) my work.\" (present perfect, V3 form)",
        correctAnswer: "completed",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "What does \"He has just arrived\" express?",
        options: [
          "A habitual action",
          "A recent result linked to now",
          "A future plan",
          "An action interrupted by another",
        ],
        correctAnswer: "A recent result linked to now",
        points: 1,
      },
      {
        type: "matching",
        questionText: "Match each tense name to its correct structure.",
        pairs: [
          { prompt: "Past perfect", answer: "had + V3" },
          { prompt: "Future continuous", answer: "will be + V-ing" },
          { prompt: "Present perfect continuous", answer: "have/has been + V-ing" },
          { prompt: "Past simple", answer: "V2" },
        ],
        points: 2,
      },
      {
        type: "mcq",
        questionText: "Transform to passive: \"The team solved the problem.\"",
        options: [
          "The problem is solved by the team.",
          "The problem was solved by the team.",
          "The problem solves by the team.",
          "The problem will be solved by the team.",
        ],
        correctAnswer: "The problem was solved by the team.",
        points: 1,
      },
      {
        type: "fill_blank",
        questionText: "Passive of \"They built the bridge in 2020.\" \u2192 \"The bridge ______ built in 2020.\"",
        correctAnswer: "was",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "Which sentence correctly uses the present perfect passive?",
        options: [
          "The letter has sent.",
          "Has the letter been sent?",
          "The letter is sending.",
          "The letter has being sent.",
        ],
        correctAnswer: "Has the letter been sent?",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "Correct the error: \"I will have completed it until Friday.\"",
        options: [
          "I will have completed it by Friday.",
          "I will completed it by Friday.",
          "I have completed it until Friday.",
          "I will have complete it by Friday.",
        ],
        correctAnswer: "I will have completed it by Friday.",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "Correct the error: \"She has completed it yesterday.\"",
        options: [
          "She completed it yesterday.",
          "She has complete it yesterday.",
          "She have completed it yesterday.",
          "She was completing it yesterday.",
        ],
        correctAnswer: "She completed it yesterday.",
        points: 1,
      },
      {
        type: "fill_blank",
        questionText: "Passive principle: Object becomes the new subject + appropriate \"be\" + ______ (+ by agent).",
        correctAnswer: "V3",
        points: 1,
      },
    ],
  },
  {
    title: "Session 4 Quiz — Conversational Fluency",
    description: "Checks understanding of Session 4: collocations, sentence frames, conversation moves, and pronunciation for clarity.",
    questions: [
      {
        type: "matching",
        questionText: "Match each verb to the word it naturally collocates with.",
        pairs: [
          { prompt: "make", answer: "a decision" },
          { prompt: "take", answer: "responsibility" },
          { prompt: "pay", answer: "attention" },
          { prompt: "gain", answer: "experience" },
        ],
        points: 2,
      },
      {
        type: "mcq",
        questionText: "Complete: \"We should ______ this opportunity.\"",
        options: ["take advantage of", "make advantage of", "do advantage of", "get advantage"],
        correctAnswer: "take advantage of",
        points: 1,
      },
      {
        type: "fill_blank",
        questionText: "\"I ______ to learn coding.\" (sentence frame expressing desire)",
        correctAnswer: "want",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "Which phrase is used to politely ask for repetition?",
        options: [
          "Could you say that again, please?",
          "I don't understand anything.",
          "Speak properly.",
          "What?",
        ],
        correctAnswer: "Could you say that again, please?",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "In the pair \"REcord (noun) / reCORD (verb),\" what concept is being illustrated?",
        options: ["Sentence stress", "Word stress on noun-verb pairs", "Schwa sound", "Silent letters"],
        correctAnswer: "Word stress on noun-verb pairs",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "According to the 3-2-1 technique, what happens across the three rounds?",
        options: [
          "You add more details each round",
          "You repeat the same meaning with less time each round",
          "You switch topics each round",
          "You speak louder each round",
        ],
        correctAnswer: "You repeat the same meaning with less time each round",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "Which is an appropriate way to partly disagree with a claim?",
        options: [
          "You are completely wrong.",
          "I see your point, but social media can also be useful.",
          "That is a silly opinion.",
          "I don't care what you think.",
        ],
        correctAnswer: "I see your point, but social media can also be useful.",
        points: 1,
      },
      {
        type: "fill_blank",
        questionText: "\"Could you give me an ______?\" (asking for an example)",
        correctAnswer: "example",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "Fluency, according to Session 4, is best described as:",
        options: [
          "Speaking as fast as possible",
          "Speaking continuously, clearly and naturally",
          "Using difficult vocabulary",
          "Avoiding all pauses",
        ],
        correctAnswer: "Speaking continuously, clearly and naturally",
        points: 1,
      },
    ],
  },
  {
    title: "Session 5 Quiz — Real-World Communication",
    description: "Checks understanding of Session 5: the PREP and STAR frameworks, professional introductions, and respectful disagreement.",
    questions: [
      {
        type: "mcq",
        questionText: "What does the PREP structure stand for?",
        options: [
          "Point, Reason, Example, Point",
          "Plan, Research, Execute, Present",
          "Problem, Response, Evaluate, Plan",
          "Point, Request, Evidence, Practice",
        ],
        correctAnswer: "Point, Reason, Example, Point",
        points: 1,
      },
      {
        type: "matching",
        questionText: "Match each STAR letter to its meaning.",
        pairs: [
          { prompt: "S", answer: "Situation" },
          { prompt: "T", answer: "Task" },
          { prompt: "A", answer: "Action" },
          { prompt: "R", answer: "Result" },
        ],
        points: 2,
      },
      {
        type: "mcq",
        questionText: "Which introduction is most professional?",
        options: [
          "Myself Amit. I am doing BTech.",
          "My name is Amit, and I am pursuing a BTech degree.",
          "I am Amit only.",
          "Amit here, BTech student.",
        ],
        correctAnswer: "My name is Amit, and I am pursuing a BTech degree.",
        points: 1,
      },
      {
        type: "fill_blank",
        questionText: "Group discussion move: \"Building on your point, I think\u2026\" demonstrates which move — contribute, connect, clarify or invite?",
        correctAnswer: "connect",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "Which is the most diplomatic way to disagree?",
        options: [
          "You are wrong.",
          "I see it differently. May I explain why?",
          "That's not true at all.",
          "I don't agree, obviously.",
        ],
        correctAnswer: "I see it differently. May I explain why?",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "When explaining a technical idea to a non-specialist, Session 5 recommends:",
        options: [
          "Use as much jargon as possible",
          "Define the term, explain why it matters, and give an example",
          "Avoid giving any examples",
          "Speak only in technical terms",
        ],
        correctAnswer: "Define the term, explain why it matters, and give an example",
        points: 1,
      },
      {
        type: "fill_blank",
        questionText: "\"An algorithm is a set of steps used to solve a problem, like a ______ that tells us what to do in order.\"",
        correctAnswer: "recipe",
        points: 1,
      },
    ],
  },
  {
    title: "Special Session 7 Quiz — Pronunciation & Professional English",
    description: "Checks understanding of Special Session 7: sound contrasts, stress and rhythm, and professional/official English.",
    questions: [
      {
        type: "mcq",
        questionText: "What is the key difference between the /v/ and /w/ sounds?",
        options: [
          "/v/ uses the upper teeth on the lower lip, /w/ rounds the lips without teeth contact",
          "They are pronounced identically",
          "/v/ is only used in Hindi",
          "/w/ requires teeth contact",
        ],
        correctAnswer: "/v/ uses the upper teeth on the lower lip, /w/ rounds the lips without teeth contact",
        points: 1,
      },
      {
        type: "matching",
        questionText: "Match each -ed verb to its ending sound.",
        pairs: [
          { prompt: "worked", answer: "/t/" },
          { prompt: "called", answer: "/d/" },
          { prompt: "wanted", answer: "/\u026ad/" },
        ],
        points: 2,
      },
      {
        type: "mcq",
        questionText: "Which pair of words is a classic vowel-length contrast practised in this session?",
        options: ["cat / dog", "ship / sheep", "book / pen", "sun / moon"],
        correctAnswer: "ship / sheep",
        points: 1,
      },
      {
        type: "fill_blank",
        questionText: "Word stress distinguishes noun from verb: \"I will preSENT the report\" vs \"The ______ situation is serious.\" (same spelling, stressed on the first syllable)",
        correctAnswer: "present",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "In \"I NEED to SEND the FILE,\" which words typically become reduced to a schwa sound?",
        options: [
          "NEED, SEND, FILE",
          "\"to\" and \"the\"",
          "All words equally",
          "None of the words",
        ],
        correctAnswer: "\"to\" and \"the\"",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "In the email structure taught in this session, what goes in the \"TO\" field?",
        options: [
          "People who just need to be informed",
          "The person expected to act or respond",
          "Hidden recipients",
          "Nobody in particular",
        ],
        correctAnswer: "The person expected to act or respond",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "Which subject line is more effective for a professional email?",
        options: ["\"Important\"", "\"Request to reschedule Thursday's project meeting\"", "\"Hi\"", "\"Question\""],
        correctAnswer: "\"Request to reschedule Thursday's project meeting\"",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "In \"Applicants may submit an additional statement. Applicants must submit the application form,\" which word creates a requirement?",
        options: ["may", "must", "submit", "additional"],
        correctAnswer: "must",
        points: 1,
      },
      {
        type: "mcq",
        questionText: "Which rewrite of \"Kindly do the needful\" is clearer and more specific?",
        options: [
          "Please take appropriate action.",
          "Could you please approve the seminar hall booking?",
          "Do something.",
          "Needful requested.",
        ],
        correctAnswer: "Could you please approve the seminar hall booking?",
        points: 1,
      },
    ],
  },
];

async function run() {
  const { MONGODB_URI, SEED_FACULTY_EMAIL } = process.env;
  if (!MONGODB_URI) {
    console.error("MONGODB_URI is not set in backend/.env.");
    process.exit(1);
  }

  await mongoose.connect(MONGODB_URI);

  const facultyQuery = SEED_FACULTY_EMAIL
    ? { role: "faculty", email: SEED_FACULTY_EMAIL.toLowerCase() }
    : { role: "faculty", isApproved: true };
  const faculty = await User.findOne(facultyQuery).sort({ createdAt: 1 });

  if (!faculty) {
    console.error(
      "No approved faculty account found. Register a faculty account, approve it from the " +
        "admin dashboard, then re-run this script (or set SEED_FACULTY_EMAIL to target a " +
        "specific faculty account)."
    );
    await mongoose.disconnect();
    process.exit(1);
  }
  console.log(`Attributing seeded content to faculty: ${faculty.name} <${faculty.email}>`);

  // --- Study materials -------------------------------------------------
  for (const m of MATERIALS) {
    const filePath = path.join(CONTENT_DIR, m.file);
    if (!fs.existsSync(filePath)) {
      console.warn(`Skipping "${m.file}" — not found in backend/seed-content/.`);
      continue;
    }
    const existing = await StudyMaterial.findOne({ title: m.title });
    if (existing) {
      console.log(`Material already exists, skipping: ${m.title}`);
      continue;
    }

    const ext = path.extname(m.file).toLowerCase();
    const type = ext === ".pdf" ? "pdf" : ext === ".pptx" || ext === ".ppt" ? "ppt" : "doc";
    console.log(`Uploading ${m.file} to Cloudinary...`);
    const result = await uploadFileToCloudinary(filePath, "raw");

    await StudyMaterial.create({
      title: m.title,
      description: m.description,
      type,
      fileUrl: result.secure_url,
      category: m.category,
      uploadedBy: faculty._id,
    });
    console.log(`Created material: ${m.title}`);
  }

  // --- Quizzes -----------------------------------------------------------
  for (const q of QUIZZES) {
    const existing = await Quiz.findOne({ title: q.title });
    if (existing) {
      console.log(`Quiz already exists, skipping: ${q.title}`);
      continue;
    }
    await Quiz.create({
      title: q.title,
      description: q.description,
      questions: q.questions,
      published: true,
      createdBy: faculty._id,
    });
    console.log(`Created quiz: ${q.title} (${q.questions.length} questions)`);
  }

  // --- Announcement --------------------------------------------------------
  const announcementTitle = "New study materials and quizzes are live";
  const existingAnnouncement = await Announcement.findOne({ title: announcementTitle });
  if (!existingAnnouncement) {
    await Announcement.create({
      title: announcementTitle,
      body:
        "All six Spoken English session decks (Sessions 1-5 and Special Session 7) and their " +
        "worksheets are now available under Study Materials, organised by session. A quiz for " +
        "each session is also live under Quizzes — each one mixes multiple-choice, fill-in-the-" +
        "blank and matching questions drawn directly from that session's teaching. Good luck!",
      createdBy: faculty._id,
    });
    console.log(`Created announcement: ${announcementTitle}`);
  } else {
    console.log("Announcement already exists, skipping.");
  }

  console.log("Done.");
  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
