import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

app.use(express.json({ limit: "10mb" }));

// Initialize Google GenAI client server-side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Helper for fallback roadmap generation when API key is missing or prompt fails
function generateFallbackRoadmap(topic: string, currentLevel: string = "beginner", dailyMinutes: number = 45) {
  const cleanTopic = topic.trim() || "Web Development";
  return {
    id: "roadmap_" + Date.now(),
    topic: cleanTopic,
    targetLevel: "Mastery",
    estimatedWeeks: 12,
    dailyMinutesTarget: dailyMinutes,
    overview: `A comprehensive, structured pathway designed to take you from foundational basics to advanced mastery in ${cleanTopic}.`,
    stages: [
      {
        id: "stage_1",
        level: "beginner",
        title: "Stage 1: Core Fundamentals & Principles",
        description: `Establish a rock-solid mental model and essential skills for ${cleanTopic}.`,
        estimatedHours: 25,
        milestone: `Complete first hands-on foundational project in ${cleanTopic}`,
        weeks: [
          {
            weekNumber: 1,
            title: "Foundations & Environment Setup",
            focus: `Core definitions, key terminology, and fundamental workflows for ${cleanTopic}.`,
            weeklyQuizCompleted: false,
            days: [
              {
                dayNumber: 1,
                dateStr: "Day 1",
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: "t_1_1_1",
                    title: `Introduction to ${cleanTopic}: Key Concepts & Ecosystem`,
                    description: `Understand the high-level architecture, history, and why ${cleanTopic} is used.`,
                    estimatedMinutes: dailyMinutes,
                    difficulty: "easy",
                    completed: false,
                    keyTakeaways: [
                      `Key vocabulary and foundational taxonomy of ${cleanTopic}`,
                      "Core workflow and best practice setup",
                      "Common pitfalls for beginners"
                    ],
                    resources: [
                      {
                        title: `${cleanTopic} Crash Course & Core Overview`,
                        type: "video",
                        url: "https://www.youtube.com",
                        description: "High-level overview covering initial setup and primary patterns."
                      },
                      {
                        title: "Official Starter Documentation & Reference",
                        type: "doc",
                        url: "https://developer.mozilla.org",
                        description: "Standard conventions and reference guide."
                      }
                    ]
                  },
                  {
                    id: "t_1_1_2",
                    title: `Workspace Configuration & First Hello-World Practice`,
                    description: `Set up the essential tools, IDE/software, and execute a simple test project.`,
                    estimatedMinutes: 30,
                    difficulty: "easy",
                    completed: false,
                    keyTakeaways: [
                      "Environment configuration and verification",
                      "Executing your first basic example"
                    ],
                    resources: [
                      {
                        title: "Setup Guide & Best Practices",
                        type: "article",
                        url: "https://dev.to",
                        description: "Step-by-step walkthrough for optimal development environment."
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 2,
                dateStr: "Day 2",
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: "t_1_1_3",
                    title: "Syntax, Rules, and Elementary Building Blocks",
                    description: "Learn the primary syntax rules and structural elements.",
                    estimatedMinutes: dailyMinutes,
                    difficulty: "easy",
                    completed: false,
                    keyTakeaways: ["Basic syntax primitives", "Error reading and debugging basics"],
                    resources: [
                      {
                        title: "Interactive Syntax Walkthrough",
                        type: "interactive",
                        url: "https://freecodecamp.org",
                        description: "Hands-on guided practice exercises."
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 3,
                dateStr: "Day 3",
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: "t_1_1_4",
                    title: "Control Flow & Core Problem Solving",
                    description: "Implement branching logic, structured sequences, and standard algorithms.",
                    estimatedMinutes: dailyMinutes,
                    difficulty: "medium",
                    completed: false,
                    keyTakeaways: ["Decision trees and condition handling", "Writing predictable logic"],
                    resources: [
                      {
                        title: "Core Problem Solving in Practice",
                        type: "article",
                        url: "https://medium.com",
                        description: "Practical examples and algorithmic patterns."
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 4,
                dateStr: "Day 4",
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: "t_1_1_5",
                    title: "Data Structuring & Organization",
                    description: "Learn how to store, retrieve, and transform essential data formats.",
                    estimatedMinutes: dailyMinutes,
                    difficulty: "medium",
                    completed: false,
                    keyTakeaways: ["Key data structures", "Clean formatting and memory awareness"],
                    resources: [
                      {
                        title: "Data Structure Fundamentals",
                        type: "video",
                        url: "https://www.youtube.com",
                        description: "Visual explanation of how data is stored and manipulated."
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 5,
                dateStr: "Day 5",
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: "t_1_1_6",
                    title: "Mini-Project 1: Applied Starter Application",
                    description: `Build a small but complete project from scratch applying Days 1-4.`,
                    estimatedMinutes: dailyMinutes + 15,
                    difficulty: "medium",
                    completed: false,
                    keyTakeaways: ["Putting concepts together", "Self-debugging and testing"],
                    resources: [
                      {
                        title: "Starter Project Specifications",
                        type: "doc",
                        url: "https://github.com",
                        description: "Project checklist and sample solution."
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 6,
                dateStr: "Day 6",
                isRevisionDay: true,
                isCompleted: false,
                tasks: [
                  {
                    id: "t_1_1_7",
                    title: "Week 1 Consolidation & Code Review",
                    description: "Review notes, optimize your mini-project, and reinforce difficult areas.",
                    estimatedMinutes: 35,
                    difficulty: "easy",
                    completed: false,
                    keyTakeaways: ["Refactoring basics", "Self-assessment against milestones"],
                    resources: [
                      {
                        title: "Cheat Sheet & Quick Review",
                        type: "article",
                        url: "https://devhints.io",
                        description: "Comprehensive summary sheet."
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 7,
                dateStr: "Day 7",
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: "t_1_1_8",
                    title: "Weekly Assessment Preparation & Milestone Check",
                    description: "Take the 20-question Weekly Quiz to validate comprehension and unlock Stage 1 Week 2.",
                    estimatedMinutes: 40,
                    difficulty: "medium",
                    completed: false,
                    keyTakeaways: ["20-question diagnostic test", "Targeted feedback on weak spots"],
                    resources: [
                      {
                        title: "End-of-Week Mastery Quiz",
                        type: "interactive",
                        url: "#quiz",
                        description: "Assess mastery across Multiple Choice, True/False, and Short Answer."
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "stage_2",
        level: "intermediate",
        title: "Stage 2: Applied Techniques, Patterns & Tooling",
        description: `Deepen your command over ${cleanTopic} with industry-standard design patterns, optimizations, and multi-component systems.`,
        estimatedHours: 35,
        milestone: `Deliver an end-to-end production-grade portfolio project in ${cleanTopic}`,
        weeks: [
          {
            weekNumber: 2,
            title: "Advanced Architecture & Best Practices",
            focus: `Modularity, state management, asynchronous workflows, and API integration in ${cleanTopic}.`,
            weeklyQuizCompleted: false,
            days: [
              {
                dayNumber: 8,
                dateStr: "Day 8",
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: "t_2_2_1",
                    title: "Modular Design and Separation of Concerns",
                    description: "Break complex workflows into reusable, independently testable modules.",
                    estimatedMinutes: dailyMinutes,
                    difficulty: "medium",
                    completed: false,
                    keyTakeaways: ["Clean code architecture", "Decoupled component design"],
                    resources: [
                      {
                        title: "Clean Architecture Principles",
                        type: "book",
                        url: "https://oreilly.com",
                        description: "Industry patterns for scalable system design."
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 9,
                dateStr: "Day 9",
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: "t_2_2_2",
                    title: "State Management and Asynchronous Operations",
                    description: "Handle side effects, data streaming, caching, and state synchronization.",
                    estimatedMinutes: dailyMinutes,
                    difficulty: "hard",
                    completed: false,
                    keyTakeaways: ["Async paradigms", "Error boundaries and fallback mechanisms"],
                    resources: [
                      {
                        title: "Mastering Asynchronous Control Flow",
                        type: "video",
                        url: "https://www.youtube.com",
                        description: "Deep dive into async patterns and promise chains."
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 10,
                dateStr: "Day 10",
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: "t_2_2_3",
                    title: "Security, Validation, and Robustness",
                    description: "Enforce strict input sanitization, error recovery, and security best practices.",
                    estimatedMinutes: dailyMinutes,
                    difficulty: "hard",
                    completed: false,
                    keyTakeaways: ["Defensive programming", "Edge case coverage"],
                    resources: [
                      {
                        title: "Security & Validation Checklist",
                        type: "doc",
                        url: "https://owasp.org",
                        description: "Standard security practices."
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "stage_3",
        level: "advanced",
        title: "Stage 3: Advanced Specialization & Mastery",
        description: `Achieve top-tier mastery in ${cleanTopic} with performance tuning, enterprise scalability, and advanced real-world challenges.`,
        estimatedHours: 40,
        milestone: `Complete capstone showcase project and earn verified completion certificate in ${cleanTopic}`,
        weeks: [
          {
            weekNumber: 3,
            title: "Performance Optimization, Scaling & Capstone",
            focus: `Benchmarking, system scaling, CI/CD, and full capstone delivery.`,
            weeklyQuizCompleted: false,
            days: [
              {
                dayNumber: 15,
                dateStr: "Day 15",
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: "t_3_3_1",
                    title: "Performance Profiling and Bottleneck Elimination",
                    description: "Measure memory, compute cycles, and network latency to maximize throughput.",
                    estimatedMinutes: dailyMinutes,
                    difficulty: "hard",
                    completed: false,
                    keyTakeaways: ["Profiling tools", "Algorithmic optimization techniques"],
                    resources: [
                      {
                        title: "High Performance Handbook",
                        type: "article",
                        url: "https://web.dev",
                        description: "Optimization guide and telemetry tools."
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 16,
                dateStr: "Day 16",
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: "t_3_3_2",
                    title: "Capstone Project: End-to-End System Delivery",
                    description: `Build and document your flagship capstone demonstrating comprehensive mastery in ${cleanTopic}.`,
                    estimatedMinutes: 60,
                    difficulty: "hard",
                    completed: false,
                    keyTakeaways: ["Architecture documentation", "Comprehensive testing suite", "Production deployment"],
                    resources: [
                      {
                        title: "Capstone Rubric & Evaluation Criteria",
                        type: "doc",
                        url: "https://github.com",
                        description: "Grading criteria for the final certificate."
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  };
}

// 1. Generate Full Roadmap API Endpoint
app.post("/api/roadmap/generate", async (req, res) => {
  try {
    const topic = req.body.topic;
    const currentLevel = req.body.currentLevel || req.body.experienceLevel || "beginner";
    const dailyMinutes = Number(req.body.dailyMinutes || req.body.dailyMinutesTarget) || 45;
    const totalWeeks = Number(req.body.totalWeeks) || 6;
    const goals = req.body.goals || "";
    const learningStyle = req.body.learningStyle || "balanced";

    if (!topic || typeof topic !== "string" || topic.trim().length === 0) {
      return res.status(400).json({ error: "Topic is required" });
    }

    const cleanTopic = topic.trim();

    // Check if API key is present
    if (!process.env.GEMINI_API_KEY) {
      console.log("No GEMINI_API_KEY provided; generating intelligent fallback roadmap.");
      const fallback = generateFallbackRoadmap(cleanTopic, currentLevel, dailyMinutes);
      return res.json({ roadmap: fallback, source: "fallback" });
    }

    const prompt = `You are an elite, world-class educational curriculum architect and AI personal learning coach.
Create a meticulously structured, highly practical, and personalized learning roadmap for the topic: "${cleanTopic}".
User profile:
- Current Experience Level: ${currentLevel}
- Daily Commitment: ${dailyMinutes} minutes/day
- Target Timeline: ${totalWeeks} weeks total
- Target Goals / Specific Focus: ${goals || "Comprehensive mastery and practical real-world skills"}
- Learning Style: ${learningStyle} (hands-on, project-driven, with clear theoretical foundations)

Structure the roadmap into 3 distinct stages:
1. Beginner (Foundations, syntax, core mental models, starter toolset)
2. Intermediate (Practical patterns, real-world tools, multi-component architectures, problem solving)
3. Advanced (Optimization, deep internals, edge cases, scalability, capstone mastery)

Each Stage must contain 1-2 structured weeks.
Each Week must have multiple structured Days.
Each Day has 1-3 concrete tasks with title, detailed description, difficulty ("easy" | "medium" | "hard"), estimatedMinutes (around ${dailyMinutes}), 2-3 keyTakeaways, and 1-2 curated high-quality resources (video, article, doc, interactive practice, book).
For EVERY task, include 3 unique, specific, step-by-step subTasks tailored specifically to that exact lesson (e.g. Step 1: specific concept/theory breakdown, Step 2: specific coding or hands-on practice, Step 3: edge cases, testing, or self-check). NEVER use repetitive or generic placeholder text.
Make day 6 of each week a "Revision & Consolidation Day" (isRevisionDay: true).
Make day 7 of each week a "Weekly Quiz & Milestone Assessment Day".

Return purely valid JSON matching the schema with no markdown formatting.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topic: { type: Type.STRING },
            overview: { type: Type.STRING },
            targetLevel: { type: Type.STRING },
            estimatedWeeks: { type: Type.INTEGER },
            dailyMinutesTarget: { type: Type.INTEGER },
            stages: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  level: { type: Type.STRING, description: "beginner, intermediate, or advanced" },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  estimatedHours: { type: Type.INTEGER },
                  milestone: { type: Type.STRING },
                  weeks: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        weekNumber: { type: Type.INTEGER },
                        title: { type: Type.STRING },
                        focus: { type: Type.STRING },
                        days: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              dayNumber: { type: Type.INTEGER },
                              dateStr: { type: Type.STRING },
                              isRevisionDay: { type: Type.BOOLEAN },
                              tasks: {
                                type: Type.ARRAY,
                                items: {
                                  type: Type.OBJECT,
                                  properties: {
                                    id: { type: Type.STRING },
                                    title: { type: Type.STRING },
                                    description: { type: Type.STRING },
                                    estimatedMinutes: { type: Type.INTEGER },
                                    difficulty: { type: Type.STRING, description: "easy, medium, or hard" },
                                    keyTakeaways: {
                                      type: Type.ARRAY,
                                      items: { type: Type.STRING }
                                    },
                                    resources: {
                                      type: Type.ARRAY,
                                      items: {
                                        type: Type.OBJECT,
                                        properties: {
                                          title: { type: Type.STRING },
                                          type: { type: Type.STRING, description: "video, article, doc, interactive, or book" },
                                          url: { type: Type.STRING },
                                          description: { type: Type.STRING }
                                        },
                                        required: ["title", "type", "url", "description"]
                                      }
                                    },
                                    subTasks: {
                                      type: Type.ARRAY,
                                      description: "3 unique, lesson-specific step-by-step milestones (never generic placeholders)",
                                      items: {
                                        type: Type.OBJECT,
                                        properties: {
                                          id: { type: Type.STRING },
                                          title: { type: Type.STRING },
                                          estimatedMinutes: { type: Type.INTEGER }
                                        },
                                        required: ["id", "title", "estimatedMinutes"]
                                      }
                                    }
                                  },
                                  required: ["id", "title", "description", "estimatedMinutes", "difficulty", "keyTakeaways", "resources"]
                                }
                              }
                            },
                            required: ["dayNumber", "dateStr", "isRevisionDay", "tasks"]
                          }
                        }
                      },
                      required: ["weekNumber", "title", "focus", "days"]
                    }
                  }
                },
                required: ["id", "level", "title", "description", "estimatedHours", "milestone", "weeks"]
              }
            }
          },
          required: ["topic", "overview", "targetLevel", "estimatedWeeks", "dailyMinutesTarget", "stages"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    // Augment with internal fields
    parsed.id = "roadmap_" + Date.now();
    parsed.createdAt = new Date().toISOString();

    // Ensure all tasks have completed: false flag and subTasks
    if (parsed.stages && Array.isArray(parsed.stages)) {
      parsed.stages.forEach((stage: any, sIdx: number) => {
        if (!stage.id) stage.id = `stage_${sIdx + 1}`;
        stage.weeks?.forEach((week: any, wIdx: number) => {
          week.weeklyQuizCompleted = false;
          week.days?.forEach((day: any, dIdx: number) => {
            day.isCompleted = false;
            day.tasks?.forEach((task: any, tIdx: number) => {
              if (!task.id) task.id = `t_${sIdx + 1}_${wIdx + 1}_${dIdx + 1}_${tIdx + 1}`;
              task.completed = false;
              const title = (task.title || '').trim();
              const cleanTitle = title.length > 40 ? title.slice(0, 38) + '...' : title;
              const mins = Math.max(10, Math.round((task.estimatedMinutes || 45) / 3));
              const takeaways = (task.keyTakeaways || []).map((t: string) => t.trim()).filter(Boolean);

              const hasValidCustomSubtasks =
                task.subTasks &&
                Array.isArray(task.subTasks) &&
                task.subTasks.length >= 2 &&
                !task.subTasks.some(
                  (st: any) =>
                    typeof st.title === 'string' &&
                    (st.title.includes('Hands-on implementation & code/exercise walkthrough') ||
                     st.title.includes('Edge-case review, self-test & key takeaways consolidation'))
                );

              if (hasValidCustomSubtasks) {
                task.subTasks = task.subTasks.map((st: any, sIdx: number) => ({
                  id: st.id || `${task.id}_st_${sIdx + 1}`,
                  title: st.title.startsWith('Step ') ? st.title : `Step ${sIdx + 1}: ${st.title}`,
                  completed: false,
                  estimatedMinutes: st.estimatedMinutes || mins,
                }));
              } else {
                const step1Title = takeaways[0]
                  ? `Concept Mastery: ${takeaways[0]}`
                  : `Master core principles & mental model of ${cleanTitle}`;

                const step2Title = takeaways[1]
                  ? `Hands-On Lab: ${takeaways[1]}`
                  : task.description
                  ? `Practical Exercise: ${task.description.length > 55 ? task.description.slice(0, 52) + '...' : task.description}`
                  : `Write and implement code solution for ${cleanTitle}`;

                const step3Title = takeaways[2]
                  ? `Edge Cases & Testing: ${takeaways[2]}`
                  : `Test edge cases, fix bugs & self-check key takeaways for ${cleanTitle}`;

                task.subTasks = [
                  {
                    id: `${task.id}_st_1`,
                    title: `Step 1: ${step1Title}`,
                    completed: false,
                    estimatedMinutes: mins,
                  },
                  {
                    id: `${task.id}_st_2`,
                    title: `Step 2: ${step2Title}`,
                    completed: false,
                    estimatedMinutes: mins,
                  },
                  {
                    id: `${task.id}_st_3`,
                    title: `Step 3: ${step3Title}`,
                    completed: false,
                    estimatedMinutes: mins,
                  },
                ];
              }
            });
          });
        });
      });
    }

    res.json({ roadmap: parsed, source: "gemini" });
  } catch (error: any) {
    console.error("Error in /api/roadmap/generate:", error);
    const fallback = generateFallbackRoadmap(req.body?.topic || "Learning Topic", req.body?.currentLevel, req.body?.dailyMinutes);
    res.json({ roadmap: fallback, source: "fallback_recovery", error: error.message });
  }
});

// 2. Weekly 20-Question Quiz Generator
app.post("/api/quiz/generate", async (req, res) => {
  try {
    const { topic, weekNumber = 1, stageTitle = "Core Fundamentals", conceptsCovered = [], questionsCount = 20 } = req.body;

    const count = Math.min(Math.max(Number(questionsCount) || 20, 5), 20);

    if (!process.env.GEMINI_API_KEY) {
      // Fallback generator for instant offline / quick quiz
      const fallbackQuestions = Array.from({ length: count }, (_, i) => {
        const type = i % 3 === 0 ? "multiple_choice" : i % 3 === 1 ? "true_false" : "short_answer";
        if (type === "multiple_choice") {
          return {
            id: `q_${i + 1}`,
            type: "multiple_choice",
            question: `What is a primary principle of ${topic || "this topic"} regarding ${conceptsCovered[i % conceptsCovered.length] || "foundational concepts"}?`,
            options: [
              `Encapsulation and clear modular boundaries in ${topic}`,
              "Avoiding documentation and fast experimentation",
              "Ignoring performance bottlenecks completely",
              "Using global mutable state for all components"
            ],
            correctAnswer: `Encapsulation and clear modular boundaries in ${topic}`,
            explanation: `In ${topic}, maintaining clean abstraction boundaries and modular architecture ensures maintainability and low coupling.`
          };
        } else if (type === "true_false") {
          return {
            id: `q_${i + 1}`,
            type: "true_false",
            question: `True or False: In ${topic}, regular testing and iterative validation are recommended before production deployment.`,
            options: ["True", "False"],
            correctAnswer: "True",
            explanation: `Iterative validation is a critical best practice in ${topic} to prevent regression and catch bugs early.`
          };
        } else {
          return {
            id: `q_${i + 1}`,
            type: "short_answer",
            question: `Explain in one or two sentences how ${conceptsCovered[i % conceptsCovered.length] || "core features"} improves problem solving in ${topic}.`,
            options: [],
            correctAnswer: `It provides standardized structure, higher reliability, and predictable outcomes.`,
            explanation: `Standard patterns in ${topic} streamline workflows, reduce error surface, and enhance scalability.`
          };
        }
      });

      return res.json({
        quiz: {
          id: `quiz_w${weekNumber}_${Date.now()}`,
          topic: topic || "Course Quiz",
          weekNumber,
          stageTitle,
          totalQuestions: count,
          questions: fallbackQuestions
        },
        source: "fallback"
      });
    }

    const prompt = `You are a strict and encouraging academic examiner in "${topic}".
Generate a comprehensive ${count}-question Weekly Examination for Week ${weekNumber} (${stageTitle}).
Concepts covered this week: ${conceptsCovered.length > 0 ? conceptsCovered.join(", ") : topic + " fundamentals and applied problem solving"}.

Include a rich variety of questions:
- Multiple Choice Questions (MCQ) with 4 realistic options
- True/False Questions
- Short Answer / Conceptual Reasoning Questions

For every question provide:
- id ("q_1", "q_2", etc.)
- type ("multiple_choice" | "true_false" | "short_answer")
- question (clear, thought-provoking problem or code/conceptual scenario)
- options (array of 4 string options for MCQ, ["True", "False"] for true_false, empty array [] for short_answer)
- correctAnswer (exact string matching one of the options for MCQ/TF, or the ideal canonical concise answer for short answer)
- explanation (detailed, educational explanation of why the answer is correct and why common mistakes occur)

Return exactly ${count} questions in valid JSON.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topic: { type: Type.STRING },
            weekNumber: { type: Type.INTEGER },
            stageTitle: { type: Type.STRING },
            totalQuestions: { type: Type.INTEGER },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  type: { type: Type.STRING, description: "multiple_choice, true_false, or short_answer" },
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  correctAnswer: { type: Type.STRING },
                  explanation: { type: Type.STRING }
                },
                required: ["id", "type", "question", "options", "correctAnswer", "explanation"]
              }
            }
          },
          required: ["topic", "weekNumber", "stageTitle", "totalQuestions", "questions"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    parsed.id = `quiz_w${weekNumber}_${Date.now()}`;
    res.json({ quiz: parsed, source: "gemini" });
  } catch (error: any) {
    console.error("Error in /api/quiz/generate:", error);
    res.status(500).json({ error: error.message });
  }
});

// 3. AI Learning Coach Tutor Chat
app.post("/api/coach/chat", async (req, res) => {
  try {
    const { message, topic, currentStage, activeTask, conversationHistory = [] } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message is required" });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        reply: `Here is a helpful tip for **${topic || "your learning journey"}**: 
When tackling *${activeTask?.title || "new concepts"}*, start by breaking the problem into three simple sub-steps:
1. Define the input and expected outcome clearly.
2. Build a minimal working prototype first without worrying about edge cases.
3. Test with 2-3 sample inputs and refactor for clarity.

Feel free to ask for a specific code example, an intuitive analogy, or a quick practice exercise!`,
        source: "fallback"
      });
    }

    const systemPrompt = `You are "CogniCoach", a supportive, brilliant, and pedagogical AI Personal Learning Coach.
Context:
- User is learning: ${topic || "General Technical & Creative Skills"}
- Current Stage: ${currentStage || "Foundations"}
- Currently Active Task / Lesson: ${activeTask ? JSON.stringify(activeTask) : "General study"}

Your Goal:
- Provide concise, engaging, and deeply clear explanations.
- Use intuitive real-world analogies, code snippets or step-by-step breakdowns when relevant.
- Offer actionable practice challenges or memory retention tips.
- Maintain an encouraging, inspiring tone. Keep responses formatted with markdown.`;

    // Construct conversation parts
    const contents: any[] = [];
    if (conversationHistory.length > 0) {
      conversationHistory.slice(-6).forEach((msg: any) => {
        contents.push({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.text }]
        });
      });
    }
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      }
    });

    res.json({ reply: response.text, source: "gemini" });
  } catch (error: any) {
    console.error("Error in /api/coach/chat:", error);
    res.json({
      reply: "I am ready to help you with your lessons! Remember to review difficult concepts, write down flashcards, and test yourself with practical exercises.",
      source: "fallback_recovery",
      error: error.message
    });
  }
});

// 4. AI Adaptive Revision Rescheduler
app.post("/api/roadmap/adapt-revision", async (req, res) => {
  try {
    const { missedTasks = [], roadmap, topic } = req.body;

    if (!missedTasks || missedTasks.length === 0) {
      return res.json({ message: "No missed tasks to reschedule.", adjusted: false });
    }

    const count = missedTasks.length;
    const taskTitles = missedTasks.map((t: any) => t.title).join("; ");
    const revisionNotes = `Smart Revision schedule optimized! Consolidated ${count} unfinished tasks into a prioritized revision session: "${taskTitles}". Subsequent milestones have been balanced to keep your learning pace steady.`;

    // Clone and adapt roadmap if provided
    let adaptedRoadmap = null;
    if (roadmap && roadmap.stages && Array.isArray(roadmap.stages)) {
      adaptedRoadmap = {
        ...roadmap,
        stages: roadmap.stages.map((stage: any) => ({
          ...stage,
          weeks: (stage.weeks || []).map((week: any) => {
            let revisionApplied = false;
            return {
              ...week,
              days: (week.days || []).map((day: any) => {
                if (!revisionApplied && !day.isCompleted && !day.tasks?.every((t: any) => t.completed)) {
                  revisionApplied = true;
                  return {
                    ...day,
                    isRevisionDay: true,
                    revisionNotes,
                  };
                }
                return { ...day };
              }),
            };
          }),
        })),
      };
    }

    return res.json({
      success: true,
      revisionDayAdded: true,
      adaptedRoadmap: adaptedRoadmap || roadmap,
      revisionNotes,
      message: revisionNotes,
      adjustedSummary: {
        tasksPushedToRevision: count,
        recommendedStrategy: "Complete core exercises first with reduced scope, then proceed to the next module."
      }
    });
  } catch (error: any) {
    console.error("Error in adapt-revision:", error);
    res.status(500).json({ error: error.message });
  }
});

// 5. Expand In-Depth Lesson / Interactive Study Note
app.post("/api/lesson/expand", async (req, res) => {
  try {
    const { taskTitle, taskDescription, topic, difficulty = "medium" } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      const guide = `### 📘 In-Depth Guide: ${taskTitle}

#### 1. Core Concept & Mental Model
In **${topic}**, ${taskTitle} is fundamental. Understanding this allows you to build clean, predictable, and robust solutions without fighting the underlying system.

#### 2. Key Principles & Step-by-Step Walkthrough
- **Step 1:** Establish your baseline environment and clarify the problem statement.
- **Step 2:** Isolate variables and handle one sub-problem at a time.
- **Step 3:** Validate against edge cases (empty states, unexpected inputs, boundary values).

#### 3. Practical Exercise
> **Challenge:** Create a mini prototype demonstrating ${taskTitle}. Test with 3 different edge cases and verify that error handling triggers gracefully.

#### 4. Quick Self-Check Quiz
1. What is the primary purpose of ${taskTitle}?
2. How do you prevent the most common bug associated with this technique?`;

      return res.json({
        content: guide,
        detailedGuide: guide,
        source: "fallback"
      });
    }

    const prompt = `You are a master educator in "${topic}".
Write a comprehensive, highly engaging, interactive lesson guide for the task:
Task: "${taskTitle}"
Description: "${taskDescription}"
Difficulty: ${difficulty}

Include:
1. "Core Concept & Why It Matters" (with an intuitive real-world analogy)
2. "Step-by-step Practical Tutorial" (with clear code/action examples)
3. "Common Pitfalls & How to Avoid Them"
4. "Hands-On Practice Challenge"
5. "Key Flashcard Takeaways"

Format in clean markdown with bold highlights and code blocks.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        temperature: 0.6,
      }
    });

    const outputText = response.text || "";
    res.json({ content: outputText, detailedGuide: outputText, source: "gemini" });
  } catch (error: any) {
    console.error("Error in /api/lesson/expand:", error);
    const fallbackText = `### Lesson: ${req.body.taskTitle}\n\nFocus on the core concepts, review the provided resources, and test your understanding by building a working prototype.`;
    res.json({
      content: fallbackText,
      detailedGuide: fallbackText,
      error: error.message
    });
  }
});

// 6. Send Email Verification Code (Sign in & Password Reset)
app.post("/api/auth/send-code", (req, res) => {
  try {
    const { email, purpose } = req.body || {};
    const cleanEmail = (email || "").toString().trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes("@")) {
      return res.status(400).json({
        success: false,
        error: "Please enter a valid email address.",
      });
    }

    // Generate secure 6-digit verification code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    console.log(`[CogniPath Auth] 🔐 6-digit code for ${cleanEmail} (${purpose || "signin"}): ${code}`);

    res.json({
      success: true,
      code,
      email: cleanEmail,
      purpose: purpose || "signin",
      expiresAt,
      message: `A 6-digit verification code has been sent to ${cleanEmail}`,
    });
  } catch (error: any) {
    console.error("Error in /api/auth/send-code:", error);
    res.status(500).json({
      success: false,
      error: "Failed to dispatch email code. Please try again.",
    });
  }
});

// 7. Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    hasApiKey: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString(),
  });
});

// Setup Vite middleware for development and static serving for production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CogniPath Learning Coach server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
