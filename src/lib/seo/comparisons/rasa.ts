import type { FrameworkComparison } from "./types";

export const rasa: FrameworkComparison = {
  slug: "rasa",
  name: "Rasa",
  stats: { githubStars: 21114, githubForks: 4915, githubRepo: "RasaHQ/rasa", language: "Python", license: "Apache-2.0 (open-source version only)", firstRelease: "2016-10-14", lastUpdated: "2026-01-29", createdBy: "Rasa Technologies", productionReady: true, cloudOffering: "Self-managed or as a managed service" },
  title: "Rasa vs Building from Scratch",
  description:
    "Compare Rasa's agent building platform to plain Python. See what skills, the orchestrator, memory, and tool constraints actually do, and when ~60 lines is enough.",
  keywords: [
    "Rasa AI", "Rasa vs LangChain",
    "Rasa agent platform", "conversational AI platform",
    "Rasa tutorial", "Rasa skills",
  ],
  intro:
    "Rasa is a platform for building, testing, and running customer-facing conversational agents in chat and voice. You describe what the agent does as skills: Markdown files with a short header, modeled on the open Agent Skills format. You add tools in Python, and an orchestrator runs the conversation. Its older open-source framework, built on intents and stories, is in maintenance mode.",
  rows: [
    { concept: "Agent", framework: "Skills written in plain language, based on the open Agent Skills format (`skill.md`), run by an orchestrator that picks the active skill each turn", plain: "A system prompt plus a function that calls an LLM" },
    { concept: "Tools", framework: "`@tool` functions in the skill's `tools.py`, found automatically, or tools from an MCP server", plain: "A dict of callables: `tools[name](**args)`" },
    { concept: "Loop", framework: "Built in: the framework limits the options, the model picks, and tool calls are checked before they run", plain: "A `while` loop with an `if` to exit" },
    { concept: "State", framework: "Typed fields declared in `memory.yml`: skill memory for one task, project memory for the whole session", plain: "A dict updated during the conversation: `state['order_id'] = '123'`" },
    { concept: "Checkpointing", framework: "A tracker store saves every conversation event: Redis, SQL, MongoDB, DynamoDB, or in memory", plain: "`json.dump(state, open(f'{user_id}.json', 'w'))`" },
    { concept: "Human-in-loop", framework: "`requires_confirmation` holds a tool call until the customer says yes", plain: "Ask, store the pending call, and check the next message" },
    { concept: "Rules", framework: "`requires` hides a tool from the model until its condition is true; ordered blocks fix the order of steps", plain: "Filter the tools list with `if` before each LLM call" },
    { concept: "Topic changes", framework: "Built in: the current skill is paused, and the customer is offered the chance to resume it", plain: "A stack of paused tasks, plus the logic to offer them back" },
    { concept: "Voice", framework: "Telephony, barge-in, and silence handling built in, with your choice of speech provider", plain: "A separate voice framework around your agent" },
  ],
  verdict:
    "Rasa is purpose-built for customer conversations: people change topic, some steps can't be skipped, and the agent may need to run on your own infrastructure. For general-purpose agents or simple chatbots, an LLM with a system prompt and a few tools is faster to build and more flexible.",
  sections: [
    {
      heading: "What Rasa does",
      body: "Rasa gives you the parts of a customer-facing agent that sit around the model call:\n- **[skills](https://rasa.com/docs/mantle/skills)**, which describe a task in plain language, based on the open [Agent Skills](https://agentskills.io/specification) format\n- an **[orchestrator](https://rasa.com/docs/mantle/orchestration/runtime-loop)**, which picks the skill and calls tools\n- **[memory](https://rasa.com/docs/mantle/concepts/memory)** with a schema: typed fields for one skill or the whole session, with rules for who can write to them\n- **[rules](https://rasa.com/docs/mantle/reference/constraint-table)**, which limit what the model can do and when\n- **[voice](https://rasa.com/docs/mantle/voice/overview)**, including phone calls\n- **[testing](https://rasa.com/docs/mantle/testing/simulating-and-evaluating)**, with simulated conversations\n\nControl is something you add where you need it. A skill can be a few sentences. If a step matters, you hide a tool until its condition is true, ask for confirmation, or lock part of the skill into a fixed order. The rest stays conversational.\n\nThe format matters because it's portable. A skill is a folder with a Markdown file: a name, a description, and instructions. You can read it, keep it in Git, and take the instructions to other tools that use Agent Skills. The rules you add on top, like tool constraints, are specific to Rasa.\n\nIf you knew Rasa from intents, stories, and NLU training, that's the older open-source framework. It's in maintenance mode, and the current platform works differently.",
    },
    {
      heading: "The plain Python equivalent",
      body: "The core is familiar: a **while loop** that calls an LLM, runs any tools it asks for, and appends the results. State is a dict you save after each turn. Rules are an `if` that filters the tools list before the call. Confirmation is a pending tool call you hold until the next message.\n\nThat fits in about **60 lines**. What grows is the conversation handling: a stack for paused tasks, logic to offer them back, corrections, silence and interruptions on a call, and tests for all of it.",
    },
    {
      heading: "When to use Rasa",
      body: "Rasa earns its place when **customers talk to the agent** and mistakes are expensive. Think banking, telecom, insurance, and healthcare, where an eligibility check or a clear yes can't be left to chance.\n\nIt also fits when you need to run on-premises or in your own cloud with a model you choose, or when the same agent has to work in chat and on the phone.",
    },
    {
      heading: "When plain Python is enough",
      body: "If you're building a general-purpose agent, a simple Q&A bot, or an internal tool, **Rasa is overkill**. A system prompt plus a `tools` dict is simpler and easier to change.\n\nThe same goes for work that isn't a conversation, like batch document processing. Rasa is opinionated about how conversations run, and that only helps if you have one.",
    },
  ],
  faqs: [
    { question: "What is Rasa and what is it used for?", answer: "Rasa is a platform for building, testing, and running customer-facing conversational agents in chat and voice. You describe tasks as skills in Markdown, modeled on the open Agent Skills format, add tools in Python, and an orchestrator runs the conversation. It's used mostly by larger companies in areas like banking, telecom, insurance, and healthcare." },
    { question: "How does Rasa compare to using LLMs directly?", answer: "Rasa uses an LLM too, and you choose which one. The difference is what surrounds it: Rasa decides which skills and tools the model can use at each point, checks tool calls before they run, and handles topic changes and memory. Calling an LLM directly is more flexible and faster to prototype, and you build those parts yourself." },
    { question: "Do I need Rasa to build a chatbot?", answer: "No. A simple chatbot needs an LLM API call, a system prompt, and a tools dict, about 60 lines of code. Rasa helps when customers depend on the agent, some steps can't be skipped, or it has to run on your own infrastructure." },
    { question: "Is Rasa free?", answer: "There's a free Developer Edition for one agent, with up to 1,000 external or 100 internal conversations a month. Enterprise is priced on request. Rasa Open Source is still available under Apache-2.0, but it's in maintenance mode." },
  ],
  references: {
    officialSite: "https://rasa.com/",
    docs: "https://rasa.com/docs/mantle",
    github: "https://github.com/RasaHQ/rasa",
    mcpRelevant: true,
    notable: [
      {
        title: "Agent Skills specification",
        url: "https://agentskills.io/specification",
        description: "The open format that Rasa skills are based on.",
      },
      {
        title: "Rasa skills",
        url: "https://rasa.com/docs/mantle/skills",
        description: "Official documentation for skills, the unit you build Rasa agents from.",
      },
      {
        title: "The Rasa runtime loop",
        url: "https://rasa.com/docs/mantle/orchestration/runtime-loop",
        description: "Official documentation for what happens on each conversation turn.",
      },
    ],
  },
};
