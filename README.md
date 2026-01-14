# Weavy AI - LLM Workflow Builder

A modern, interactive workflow builder for creating and executing AI-powered workflows using Google's Gemini API. Built with Next.js, React Flow, and tRPC.

## Project Overview

Weavy AI is a visual workflow management application that allows users to:

- Create complex workflows using interconnected nodes
- Build pipelines with text, image, and LLM (Large Language Model) processing nodes
- Execute AI-powered workflows with Google Gemini integration
- Save and manage multiple workflows
- Handle multi-step AI processing with data flow between nodes

## Architecture

### Tech Stack

**Frontend:**

- **Next.js 16.1.1** - React framework with App Router
- **React 19.2.3** - UI library
- **React Flow (@xyflow/react 12.10.0)** - Visual workflow editor with nodes and edges
- **TypeScript 5** - Type safety
- **Tailwind CSS 4** - Utility-first CSS framework
- **Zustand** - Lightweight state management
- **React Query** - Data fetching and caching

**Backend:**

- **Next.js API Routes** - Serverless backend functions
- **tRPC 11.8.1** - Type-safe RPC framework
- **Prisma 7.2.0** - ORM for database management
- **PostgreSQL** - Primary database

**Authentication:**

- **Clerk** - User authentication and management

**AI Integration:**

- **Google Generative AI (@google/generative-ai 0.24.1)** - Gemini API integration

**UI Components:**

- **Shadcn** - Unstyled, accessible component primitives
- **Lucide React** - Icon library

## Project Structure

```
weavy-clone/
├── src/
│   ├── app/                        # Next.js App Router
│   │   ├── api/                    # API routes
│   │   │   ├── llm/route.ts        # LLM execution endpoint
│   │   │   └── trpc/[trpc]/        # tRPC endpoint
│   │   ├── workflow/               # Workflow pages
│   │   │   ├── page.tsx            # Workflows list
│   │   │   └── [id]/page.tsx       # Workflow editor
│   │   ├── sign-in/                # Clerk sign-in page
│   │   ├── sign-up/                # Clerk sign-up page
│   │   ├── layout.tsx              # Root layout
│   │   └── page.tsx                # Home page
│   ├── components/
│   │   ├── ui/                     # Reusable UI components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── input.tsx
│   │   │   ├── select.tsx
│   │   │   ├── sidebar.tsx
│   │   │   └── ...
│   │   └── workflow/               # Workflow-specific components
│   │       ├── Canvas.tsx          # Main workflow editor canvas
│   │       ├── CustomEdge.tsx      # Node connection edges
│   │       ├── NodeWrapper.tsx     # Node wrapper component
│   │       ├── WorkflowSidebar.tsx # Sidebar with tools
│   │       └── nodes/              # Node type implementations
│   │           ├── TextNode.tsx
│   │           ├── ImageNode.tsx
│   │           └── LLMNode.tsx
│   ├── server/
│   │   └── api/
│   │       ├── root.ts             # tRPC router root
│   │       ├── trpc.ts             # tRPC setup
│   │       └── routers/
│   │           └── workflow.ts     # Workflow CRUD operations
│   ├── hooks/
│   │   ├── use-mobile.ts           # Mobile detection hook
│   │   └── useDebounce.ts          # Debounce hook
│   ├── lib/
│   │   ├── dagValidation.ts        # DAG validation logic
│   │   ├── db.ts                   # Prisma client setup
│   │   ├── gemini.ts               # Gemini API integration
│   │   └── utils.ts                # Utility functions
│   ├── store/
│   │   └── workflowStore.ts        # Zustand workflow state
│   ├── types/
│   │   └── workflow.ts             # TypeScript types
│   └── utils/
│       └── trpc.tsx                # tRPC client setup
├── prisma/
│   ├── schema.prisma               # Database schema
│   └── migrations/                 # Database migrations
├── public/                         # Static assets
├── package.json                    # Dependencies
├── tsconfig.json                   # TypeScript config
├── next.config.ts                  # Next.js config
├── tailwind.config.ts              # Tailwind CSS config
├── components.json                 # Component registry
└── README.md                       # This file
```

## Key Features

### Workflow Management

- ✅ Create, read, update, and delete workflows
- ✅ Auto-save functionality with debouncing
- ✅ Undo/Redo support for node operations
- ✅ Multiple concurrent workflows

### Visual Workflow Editor

- ✅ Drag-and-drop node interface using React Flow
- ✅ Real-time node connection validation
- ✅ Cycle detection in DAG (Directed Acyclic Graph)
- ✅ Pan and zoom controls
- ✅ Mini-map for navigation

### AI Integration

- ✅ Google Gemini API integration
- ✅ Multi-modal input (text and images)
- ✅ Custom system prompts
- ✅ Real-time AI execution results

### Authentication

- ✅ Secure user authentication with Clerk
- ✅ Protected routes and procedures
- ✅ User-specific workflow isolation

### Responsive Design

- ✅ Mobile-friendly interface
- ✅ Responsive grid layout
- ✅ Touch-friendly controls

## Workflow Node Types

### 1. **Text Node**

- Input and output text data
- Used for storing text content or transformations

### 2. **Image Node**

- Handle image inputs and outputs
- Support for image file uploads and URLs

### 3. **LLM Node**

- Execute AI operations using Google Gemini
- Support for images as input to AI models
- System prompts and user messages

## Getting Started

### Prerequisites

- Node.js 18+ and pnpm
- PostgreSQL database
- Google Cloud Project with Generative AI API enabled
- Clerk authentication account

### Environment Variables

Create a `.env.local` file in the root directory:

```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/weavy"

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

# Google Generative AI (Gemini)
GOOGLE_API_KEY=your_google_api_key

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd weavy-clone
```

2. Install dependencies:

```bash
pnpm install
```

3. Set up the database:

```bash
# Create PostgreSQL database first
# Then run migrations
pnpm prisma migrate dev
```

4. Generate Prisma Client:

```bash
pnpm prisma generate
```

### Running the Application

**Development mode:**

```bash
pnpm run dev
```

The application will start at `http://localhost:3000`

**Production build:**

```bash
pnpm run build
pnpm run start
```

## Security Features

- **Authentication:** Clerk handles secure user authentication
- **Authorization:** Protected tRPC procedures ensure users can only access their workflows
- **Type Safety:** Full TypeScript implementation prevents runtime errors
- **Input Validation:** Zod schema validation on all tRPC inputs
- **CORS:** Configured for secure API access

## State Management

### Zustand Workflow Store

Located in `/src/store/workflowStore.ts`, manages:

- Current workflow nodes and edges
- Viewport state (pan/zoom)
- Undo/Redo history
- Node operations (add, remove, update)
- Connection operations

## Learning Resources

- [React Flow Documentation](https://reactflow.dev/)
- [tRPC Documentation](https://trpc.io/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [Google Generative AI](https://ai.google.dev/)
- [Clerk Documentation](https://clerk.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
