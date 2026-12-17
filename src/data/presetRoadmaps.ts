import { Roadmap } from '../types';

export const PRESET_ROADMAPS: Roadmap[] = [
  {
    id: 'roadmap_python_fullstack',
    topic: 'Python Programming & Applied Software Engineering',
    overview: 'From fundamental syntax, data structures, and OOP to modern backend APIs, automation scripting, and asynchronous architecture.',
    targetLevel: 'Advanced Industry Ready',
    estimatedWeeks: 6,
    dailyMinutesTarget: 45,
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    lastStudiedAt: new Date().toISOString(),
    stages: [
      {
        id: 'stage_py_1',
        level: 'beginner',
        title: 'Stage 1: Python Core Foundations & Control Flow',
        description: 'Master Python mental models, data types, logic structures, collections, and algorithmic problem solving.',
        estimatedHours: 20,
        milestone: 'Build a Terminal Task & Data Management CLI application',
        weeks: [
          {
            weekNumber: 1,
            title: 'Syntax, Structures & Functional Thinking',
            focus: 'Python environment setup, variables, loops, list comprehensions, and pure functions.',
            weeklyQuizCompleted: true,
            weeklyQuizScore: 90,
            weeklyQuizPassed: true,
            days: [
              {
                dayNumber: 1,
                dateStr: 'Day 1',
                isRevisionDay: false,
                isCompleted: true,
                tasks: [
                  {
                    id: 't_py_1_1',
                    title: 'Python Ecosystem, Virtual Environments & REPL',
                    description: 'Set up pyenv/venv, understand bytecode interpretation vs compiled binaries, and configure VS Code with Ruff linter.',
                    estimatedMinutes: 45,
                    difficulty: 'easy',
                    completed: true,
                    completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                    keyTakeaways: ['Virtual environment isolation', 'Interactive REPL usage', 'PEP 8 formatting'],
                    resources: [
                      {
                        title: 'Official Python Tutorial: Getting Started',
                        type: 'doc',
                        url: 'https://docs.python.org/3/tutorial/',
                        description: 'Official Python 3 documentation for beginners.'
                      },
                      {
                        title: 'Modern Python Setup & Tooling 2026',
                        type: 'video',
                        url: 'https://youtube.com',
                        description: 'Clean setup guide with venv, pip, and debuggers.'
                      }
                    ]
                  },
                  {
                    id: 't_py_1_2',
                    title: 'Variables, Dynamic Typing & Memory References',
                    description: 'Understand immutable primitives (int, float, str, tuple) vs mutable structures (list, dict, set) and id() memory behavior.',
                    estimatedMinutes: 40,
                    difficulty: 'easy',
                    completed: true,
                    completedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
                    keyTakeaways: ['Pass-by-object-reference semantics', 'String formatting with f-strings', 'Type casting subtleties'],
                    resources: [
                      {
                        title: 'Python Memory Model Deep Dive',
                        type: 'article',
                        url: 'https://realpython.com',
                        description: 'Explains mutable vs immutable objects and references.'
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 2,
                dateStr: 'Day 2',
                isRevisionDay: false,
                isCompleted: true,
                tasks: [
                  {
                    id: 't_py_1_3',
                    title: 'Control Flow, Pattern Matching & Comprehensions',
                    description: 'Implement match/case statements, guard clauses, and efficient list/dict comprehensions with filtering.',
                    estimatedMinutes: 50,
                    difficulty: 'medium',
                    completed: true,
                    completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
                    keyTakeaways: ['Structural pattern matching in Python 3.10+', 'Expressive single-line comprehensions', 'Avoiding nested loops'],
                    resources: [
                      {
                        title: 'List Comprehensions with Real-world Examples',
                        type: 'interactive',
                        url: 'https://exercism.org/tracks/python',
                        description: 'Guided coding exercises on comprehensions.'
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 3,
                dateStr: 'Day 3',
                isRevisionDay: false,
                isCompleted: true,
                tasks: [
                  {
                    id: 't_py_1_4',
                    title: 'Functions, Scoping, *args/**kwargs & Type Hints',
                    description: 'Write robust functions with LEGB scope hierarchy, default mutable argument traps, and Python typing hints.',
                    estimatedMinutes: 45,
                    difficulty: 'medium',
                    completed: true,
                    completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                    keyTakeaways: ['Never use mutable defaults (e.g. def foo(x=[]) )', 'Type annotations with typing module', 'Unpacking operators'],
                    resources: [
                      {
                        title: 'Python Type Hints & MyPy Guide',
                        type: 'article',
                        url: 'https://realpython.com',
                        description: 'Enforcing static safety in dynamic Python.'
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 4,
                dateStr: 'Day 4',
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: 't_py_1_5',
                    title: 'Error Handling, Custom Exceptions & Context Managers',
                    description: 'Use try/except/else/finally gracefully, raise domain-specific custom exceptions, and implement "with" statements.',
                    estimatedMinutes: 45,
                    difficulty: 'medium',
                    completed: false,
                    keyTakeaways: ['EAFP vs LBYL philosophy', 'Defining custom Exception classes', '__enter__ and __exit__ protocols'],
                    resources: [
                      {
                        title: 'Idiomatic Error Handling in Python',
                        type: 'video',
                        url: 'https://youtube.com',
                        description: 'Clean exception handling patterns.'
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 5,
                dateStr: 'Day 5',
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: 't_py_1_6',
                    title: 'Mini-Project: Automated File Analyzer & Data Parser',
                    description: 'Build a CLI tool that parses CSV/JSON logs, aggregates summary stats, and outputs formatted Markdown reports.',
                    estimatedMinutes: 60,
                    difficulty: 'medium',
                    completed: false,
                    keyTakeaways: ['Pathlib and file I/O operations', 'JSON serialization', 'Argument parsing with argparse'],
                    resources: [
                      {
                        title: 'Building Production CLIs with Python',
                        type: 'article',
                        url: 'https://dev.to',
                        description: 'Step-by-step CLI construction tutorial.'
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 6,
                dateStr: 'Day 6',
                isRevisionDay: true,
                isCompleted: false,
                tasks: [
                  {
                    id: 't_py_1_7',
                    title: 'Smart Revision & Code Refactoring',
                    description: 'Review difficult tasks, consolidate exceptions and context managers, and run Ruff & Black formatters.',
                    estimatedMinutes: 35,
                    difficulty: 'easy',
                    completed: false,
                    keyTakeaways: ['Spaced repetition consolidation', 'Clean code review habits'],
                    resources: [
                      {
                        title: 'Python Anti-Patterns & Best Practices',
                        type: 'doc',
                        url: 'https://docs.python-guide.org',
                        description: 'Hitchhikers Guide to Python.'
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 7,
                dateStr: 'Day 7',
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: 't_py_1_8',
                    title: 'Week 1 Comprehensive 20-Question Mastery Quiz',
                    description: 'Test your understanding across syntax, memory models, exception chains, and functional tools.',
                    estimatedMinutes: 40,
                    difficulty: 'medium',
                    completed: false,
                    keyTakeaways: ['20 diagnostic questions', 'Identify knowledge gaps before Stage 2'],
                    resources: [
                      {
                        title: 'Week 1 Diagnostic Assessment',
                        type: 'interactive',
                        url: '#quiz',
                        description: 'Take the weekly evaluation quiz.'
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
        id: 'stage_py_2',
        level: 'intermediate',
        title: 'Stage 2: Object-Oriented Architecture, Concurrency & Web APIs',
        description: 'Deep dive into OOP, dunder protocols, decorators, generators, asynchronous asyncio, and FastAPI REST microservices.',
        estimatedHours: 30,
        milestone: 'Deliver a high-throughput async REST API with SQLite/Postgres persistence and JWT authentication',
        weeks: [
          {
            weekNumber: 2,
            title: 'Object-Oriented Design & Dunder Methods',
            focus: 'Classes, inheritance, polymorphism, dataclasses, properties, and magic methods (__repr__, __getitem__, __iter__).',
            weeklyQuizCompleted: false,
            days: [
              {
                dayNumber: 8,
                dateStr: 'Day 8',
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: 't_py_2_1',
                    title: 'OOP Principles, Composition over Inheritance, & Dataclasses',
                    description: 'Design robust class hierarchies, implement @dataclass, encapsulate state with @property getters/setters.',
                    estimatedMinutes: 50,
                    difficulty: 'medium',
                    completed: false,
                    keyTakeaways: ['Dataclasses vs Pydantic', 'Encapsulation with name mangling', 'Composition patterns'],
                    resources: [
                      {
                        title: 'Python Dataclasses in Depth',
                        type: 'video',
                        url: 'https://youtube.com',
                        description: 'Modern object modeling in Python.'
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 9,
                dateStr: 'Day 9',
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: 't_py_2_2',
                    title: 'Custom Iterators, Generators & Memory Streaming',
                    description: 'Implement the iterator protocol (__iter__, __next__), yield generators, and stream large datasets with minimal RAM.',
                    estimatedMinutes: 50,
                    difficulty: 'hard',
                    completed: false,
                    keyTakeaways: ['Generator expressions', 'Memory benchmarking with sys.getsizeof', 'itertools module'],
                    resources: [
                      {
                        title: 'Generators: Saving Gigabytes of Memory',
                        type: 'article',
                        url: 'https://realpython.com',
                        description: 'Itertools and generator internals.'
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 10,
                dateStr: 'Day 10',
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: 't_py_2_3',
                    title: 'Decorators, Closures, and Higher-Order Functions',
                    description: 'Master first-class functions, parameter-taking decorators, functools.wraps, and lru_cache memoization.',
                    estimatedMinutes: 45,
                    difficulty: 'hard',
                    completed: false,
                    keyTakeaways: ['Decorating functions & methods', 'Preserving docstrings with @wraps', 'Timing/logging decorators'],
                    resources: [
                      {
                        title: 'Mastering Python Decorators',
                        type: 'article',
                        url: 'https://realpython.com',
                        description: 'From simple wrappers to parameterized decorators.'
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
        id: 'stage_py_3',
        level: 'advanced',
        title: 'Stage 3: Async Concurrency, Performance Profiling & Capstone',
        description: 'Build enterprise-grade systems utilizing asyncio event loops, multiprocessing vs threading, C extensions, and full CI/CD deployment.',
        estimatedHours: 35,
        milestone: 'Deploy Capstone: Distributed Asynchronous Worker & Real-time Analytics System with Docker & Tests',
        weeks: [
          {
            weekNumber: 3,
            title: 'Asyncio, Profiling & Production Deployment',
            focus: 'Asynchronous event loops, tasks, semaphores, cProfile, and PyTest coverage suites.',
            weeklyQuizCompleted: false,
            days: [
              {
                dayNumber: 15,
                dateStr: 'Day 15',
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: 't_py_3_1',
                    title: 'Asyncio Event Loop, Coroutines & Non-blocking I/O',
                    description: 'Understand cooperative multitasking, async/await syntax, asyncio.gather, and connection pooling.',
                    estimatedMinutes: 60,
                    difficulty: 'hard',
                    completed: false,
                    keyTakeaways: ['Event loop mechanics', 'Avoiding CPU-bound code in async loops', 'HTTP clients with aiohttp / httpx'],
                    resources: [
                      {
                        title: 'Asyncio Walkthrough & Best Practices',
                        type: 'video',
                        url: 'https://youtube.com',
                        description: 'How the Python event loop truly works.'
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 16,
                dateStr: 'Day 16',
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: 't_py_3_2',
                    title: 'Capstone: End-to-End Microservice with Full Test Suite',
                    description: 'Build, dockerize, and test your capstone project using pytest, pytest-cov, and Github Actions workflows.',
                    estimatedMinutes: 90,
                    difficulty: 'hard',
                    completed: false,
                    keyTakeaways: ['Unit & Integration testing with fixtures', 'Containerization with Docker', 'Production deployment standards'],
                    resources: [
                      {
                        title: 'Production Python Standards & CI/CD',
                        type: 'doc',
                        url: 'https://github.com',
                        description: 'Testing and automation blueprint.'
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
  },
  {
    id: 'roadmap_graphic_design',
    topic: 'Graphic Design, Visual Identity & UI Aesthetics',
    overview: 'Master typography, color psychology, layout grids, logo identity systems, vector crafting, and modern digital product branding.',
    targetLevel: 'Professional Designer Portfolio',
    estimatedWeeks: 6,
    dailyMinutesTarget: 40,
    createdAt: new Date().toISOString(),
    lastStudiedAt: new Date().toISOString(),
    stages: [
      {
        id: 'stage_gd_1',
        level: 'beginner',
        title: 'Stage 1: Core Design Fundamentals, Typography & Composition',
        description: 'Grasp the essential visual grammar: visual hierarchy, whitespace rhythm, golden ratio, typography pairing, and contrast rules.',
        estimatedHours: 18,
        milestone: 'Design a Brand Typography Specimen & Editorial Layout Poster',
        weeks: [
          {
            weekNumber: 1,
            title: 'Principles of Visual Perception & Layout',
            focus: 'Gestalt principles, focal points, typography anatomy, and mathematical grid systems.',
            weeklyQuizCompleted: false,
            days: [
              {
                dayNumber: 1,
                dateStr: 'Day 1',
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: 't_gd_1_1',
                    title: 'Gestalt Principles: Proximity, Similarity & Closure',
                    description: 'Explore how human vision organizes visual clutter into coherent shapes and groups.',
                    estimatedMinutes: 40,
                    difficulty: 'easy',
                    completed: false,
                    keyTakeaways: ['Visual grouping rules', 'Law of Prägnanz', 'Creating effortless readability'],
                    resources: [
                      {
                        title: 'Gestalt Theory for Designers',
                        type: 'article',
                        url: 'https://www.interaction-design.org',
                        description: 'Comprehensive visual examples of Gestalt in UI and graphic design.'
                      }
                    ]
                  }
                ]
              },
              {
                dayNumber: 2,
                dateStr: 'Day 2',
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: 't_gd_1_2',
                    title: 'Typography Anatomy, Scale & Hierarchy',
                    description: 'Master x-height, ascenders/descenders, tracking, leading, and pairing serif with geometric sans-serif.',
                    estimatedMinutes: 45,
                    difficulty: 'easy',
                    completed: false,
                    keyTakeaways: ['Modular typography scales', 'Optical kerning rules', 'Pairing maximum 2 typefaces'],
                    resources: [
                      {
                        title: 'Butterick’s Practical Typography',
                        type: 'book',
                        url: 'https://practicaltypography.com',
                        description: 'The golden reference for type design.'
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
        id: 'stage_gd_2',
        level: 'intermediate',
        title: 'Stage 2: Color Systems, Vector Crafting & Brand Identity',
        description: 'Formulate accessible color palettes (WCAG AAA), vector bezier curve control, logo iconography, and cohesive brand guidelines.',
        estimatedHours: 24,
        milestone: 'Complete a Full Brand Identity System with Brand Guidelines Book',
        weeks: [
          {
            weekNumber: 2,
            title: 'Vector Mastery & Iconography',
            focus: 'Boolean vector operations, golden ratio curves, and comprehensive design tokens.',
            weeklyQuizCompleted: false,
            days: [
              {
                dayNumber: 8,
                dateStr: 'Day 8',
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: 't_gd_2_1',
                    title: 'Color Spaces (RGB, CMYK, OKLCH) & Harmony Rules',
                    description: 'Build mathematically harmonious palettes using analogous, split-complementary, and perceptual lightness curves.',
                    estimatedMinutes: 45,
                    difficulty: 'medium',
                    completed: false,
                    keyTakeaways: ['Perceptually uniform colors with OKLCH', 'Semantic color tokens', 'Accessible contrast formulas'],
                    resources: [
                      {
                        title: 'Color Theory & Digital Palette Engineering',
                        type: 'video',
                        url: 'https://youtube.com',
                        description: 'Creating high-impact modern color schemes.'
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
        id: 'stage_gd_3',
        level: 'advanced',
        title: 'Stage 3: Advanced Visual Systems, 3D/Motion & Portfolio Capstone',
        description: 'Integrate kinetic motion design, design systems, generative aesthetics, and craft an interactive case study showcase.',
        estimatedHours: 30,
        milestone: 'Publish Flagship Portfolio Showcase & Earn Verified Graphic Design Master Certificate',
        weeks: [
          {
            weekNumber: 3,
            title: 'Design Systems & Capstone Case Study',
            focus: 'Design token architecture, multi-platform brand rollout, and client presentation.',
            weeklyQuizCompleted: false,
            days: [
              {
                dayNumber: 15,
                dateStr: 'Day 15',
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: 't_gd_3_1',
                    title: 'Comprehensive Brand Design System & Token Export',
                    description: 'Create components, spacing grids, typography hierarchies, and export tokens for developer handoff.',
                    estimatedMinutes: 60,
                    difficulty: 'hard',
                    completed: false,
                    keyTakeaways: ['Design tokens specification', 'Component variant states', 'Handoff documentation'],
                    resources: [
                      {
                        title: 'Building Enterprise Design Systems',
                        type: 'article',
                        url: 'https://medium.com',
                        description: 'Architecture and governance for scalable design systems.'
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
  },
  {
    id: 'roadmap_ai_llm',
    topic: 'Artificial Intelligence & Modern LLM Engineering',
    overview: 'Understand transformer architectures, prompt engineering, RAG (Retrieval-Augmented Generation), vector databases, fine-tuning, and AI agents.',
    targetLevel: 'AI Engineer & Agent Architect',
    estimatedWeeks: 8,
    dailyMinutesTarget: 50,
    createdAt: new Date().toISOString(),
    lastStudiedAt: new Date().toISOString(),
    stages: [
      {
        id: 'stage_ai_1',
        level: 'beginner',
        title: 'Stage 1: AI Fundamentals, Transformers & Prompt Architectures',
        description: 'Explore neural attention mechanisms, tokenization, embeddings, temperature sampling, and zero/few-shot prompt strategies.',
        estimatedHours: 25,
        milestone: 'Build an Interactive Prompt-Driven Knowledge Assistant with Structured Outputs',
        weeks: [
          {
            weekNumber: 1,
            title: 'Generative AI Foundations & Embeddings',
            focus: 'Tokens, self-attention, context windows, vector spaces, and API integration.',
            weeklyQuizCompleted: false,
            days: [
              {
                dayNumber: 1,
                dateStr: 'Day 1',
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: 't_ai_1_1',
                    title: 'Transformer Architecture & Self-Attention Explained',
                    description: 'Learn how encoders/decoders process parallel token sequences using multi-head query-key-value attention matrices.',
                    estimatedMinutes: 50,
                    difficulty: 'medium',
                    completed: false,
                    keyTakeaways: ['Attention Is All You Need core mechanics', 'Residual connections & layer normalization', 'Positional encodings'],
                    resources: [
                      {
                        title: 'The Illustrated Transformer by Jay Alammar',
                        type: 'article',
                        url: 'https://jalammar.github.io/illustrated-transformer/',
                        description: 'Visual intuitive explanation of transformer internals.'
                      },
                      {
                        title: '3Blue1Brown: But what is a GPT?',
                        type: 'video',
                        url: 'https://youtube.com',
                        description: 'Mathematical intuition behind large language models.'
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
        id: 'stage_ai_2',
        level: 'intermediate',
        title: 'Stage 2: RAG Pipelines, Vector Search & Function Calling',
        description: 'Build production semantic search, chunking strategies, hybrid BM25 + dense vector ranking, and tool/function execution.',
        estimatedHours: 35,
        milestone: 'Construct a Multi-Source Enterprise Document RAG Agent with Citation Grounding',
        weeks: [
          {
            weekNumber: 2,
            title: 'Vector Databases, Embeddings & RAG Optimization',
            focus: 'Semantic chunking, cosine distance, vector indexes (HNSW, IVFFlat), and re-ranking.',
            weeklyQuizCompleted: false,
            days: [
              {
                dayNumber: 8,
                dateStr: 'Day 8',
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: 't_ai_2_1',
                    title: 'Semantic Vector Search & Indexing Mechanisms',
                    description: 'Generate dense embeddings, store in vector databases, and implement k-nearest neighbors retrieval.',
                    estimatedMinutes: 50,
                    difficulty: 'medium',
                    completed: false,
                    keyTakeaways: ['Vector similarity metrics', 'Indexing tradeoffs (speed vs recall)', 'Metadata filtering'],
                    resources: [
                      {
                        title: 'Vector Search Handbook',
                        type: 'doc',
                        url: 'https://pinecone.io/learn',
                        description: 'Complete guide to vector databases and similarity search.'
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
        id: 'stage_ai_3',
        level: 'advanced',
        title: 'Stage 3: Autonomous Agents, Multi-Agent Swarms & Fine-Tuning',
        description: 'Implement ReAct / Plan-and-Solve cognitive loops, memory architectures, LoRA fine-tuning, and production evaluation rubrics.',
        estimatedHours: 40,
        milestone: 'Deploy Autonomous Multi-Agent Research & Software Engineering Swarm Capstone',
        weeks: [
          {
            weekNumber: 3,
            title: 'Agentic Architectures & Evaluation Metrics',
            focus: 'Cognitive loops, short/long-term memory, RAG Triad evaluation, and red-teaming.',
            weeklyQuizCompleted: false,
            days: [
              {
                dayNumber: 15,
                dateStr: 'Day 15',
                isRevisionDay: false,
                isCompleted: false,
                tasks: [
                  {
                    id: 't_ai_3_1',
                    title: 'ReAct Agent Loops & Tool Protocol Execution',
                    description: 'Build an autonomous agent that reasons step-by-step, calls external APIs, evaluates responses, and self-corrects.',
                    estimatedMinutes: 60,
                    difficulty: 'hard',
                    completed: false,
                    keyTakeaways: ['Reasoning + Action loop structure', 'Handling tool error states', 'Context management for long horizon plans'],
                    resources: [
                      {
                        title: 'Building Effective AI Agents (Anthropic / DeepMind)',
                        type: 'article',
                        url: 'https://anthropic.com/research',
                        description: 'State of the art agent design patterns.'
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
  }
];
