import type { VsCopy } from "../types";

const copy: VsCopy = {
  headToHead: `LangGraph is a low-level library for building agents as graphs. Rasa is a platform for building customer-facing conversational agents, in chat and on the phone. Both have a loop, state, persistence and approvals. The difference is who writes the conversation handling.

In LangGraph, **you draw the conversation**. You define a typed \`State\`, add nodes, connect them with edges, and compile the graph with a checkpointer. Every route a customer can take is one you wrote.

In Rasa, **you describe it**. You write [skills](https://rasa.com/docs/mantle/skills) in plain language, add [tools](https://rasa.com/docs/mantle/concepts/tools) in Python, and Rasa's orchestrator runs the conversation. It offers the model the skills and tools allowed at that moment, tracks memory, and handles detours.

**The skill format is portable.** Rasa skills are based on the open [Agent Skills](https://agentskills.io/specification) format: a folder with a Markdown file that holds a name, a description and instructions. The instructions aren't locked in, so you can take them to other tools that use the format. The rules you add on top are specific to Rasa. In LangGraph, the behavior lives in your graph code.

### What you write, and what comes built in

- **Loop.** LangGraph: [conditional edges](https://docs.langchain.com/oss/python/langgraph/graph-api#conditional-edges), or [\`Command(goto=...)\`](https://docs.langchain.com/oss/python/langgraph/graph-api#command). Rasa: [the same loop](https://rasa.com/docs/mantle/orchestration/runtime-loop) runs every turn, so there's nothing to wire. The framework narrows the options, the model picks, and tool calls are checked before they run.
- **State.** LangGraph: a schema plus a [reducer](https://docs.langchain.com/oss/python/langgraph/graph-api#reducers) for each key that should append. Rasa: typed fields you declare in [\`memory.yml\`](https://rasa.com/docs/mantle/reference/memory-yml), for one skill or the whole session. Conversation history is recorded for you.
- **Checkpointing.** LangGraph: a [checkpointer](https://docs.langchain.com/oss/python/langgraph/checkpointers) such as \`PostgresSaver\`, keyed by \`thread_id\`. Rasa: a [tracker store](https://rasa.com/docs/mantle/reference/integrations-yml#tracker_store) saves each conversation's events. Pick Redis, SQL, MongoDB or DynamoDB in config.
- **Asking and waiting.** LangGraph: [\`interrupt()\`](https://docs.langchain.com/oss/python/langgraph/interrupts), then \`Command(resume=...)\`. The node restarts from the top on resume, so code before the interrupt must be safe to repeat. Rasa: the skill asks, and carries on with the next message.
- **Changing topic.** LangGraph: routing and resume nodes you write. Rasa: the current skill is paused, and [a built-in skill](https://rasa.com/docs/mantle/reference/builtin-skills#continue-interrupted) offers to pick it back up at the same step.
- **Rules.** LangGraph: edges or middleware. Rasa: [\`requires\`](https://rasa.com/docs/mantle/build-guide/tool-constraints#requires-gating) hides a tool from the model until its condition is true, and [\`requires_confirmation\`](https://rasa.com/docs/mantle/build-guide/tool-constraints#explicit-confirmations) holds the call until the customer says yes.
- **Phone calls.** LangGraph: add a voice framework. Rasa: [telephony, barge-in and silence handling](https://rasa.com/docs/mantle/voice/overview#what-mantle-handles-for-you) are included, and you choose the speech provider.

### How memory works in Rasa

Memory is a schema, not a free-form dict. Each field has a type and its own rules, and training fails if a tool writes to a field you haven't declared.

- **Short-term: [skill memory](https://rasa.com/docs/mantle/reference/memory-yml#skill-vs-project-memory).** What one task needs, like the reason for a refund. It resets when that skill starts again.
- **Session-wide: project memory.** What every skill should know, like who the customer is. It lasts for the session, and is locked after the first write unless you allow changes.
- **Between sessions: your own systems.** Past conversations stay in the tracker store, but a new session starts with empty memory. To recognize a returning customer, pass their details in at the start with [\`seed\`](https://rasa.com/docs/mantle/reference/memory-yml#seeding-from-session-start), or load them with a tool.

\`\`\`yaml
# skills/refund/memory.yml
order_eligible:
  type: bool
refund_issued:
  type: bool
refund_declined:
  type: bool
  description: True once the customer knows why there's no refund.
  llm_settable: true
refund_reason:
  type: categorical
  enum_values: [damaged, late, wrong_item]
  description: Why the customer wants a refund.
  llm_settable: true   # the model may fill this in

# memory.yml, shared by every skill
customer_id:
  type: text
  seed: true           # passed in when the session starts
  pii: true            # hidden from prompts
language:
  type: text
  mutable: true        # can change mid-session
\`\`\`

By default the model can't write to memory. Tools can. The model can only fill in a field you mark [\`llm_settable\`](https://rasa.com/docs/mantle/reference/memory-yml#llm_settable), or one a \`collect:\` step asks the customer for. So the model can note a refund reason, or that it turned a refund down, but it can't decide that an order is eligible.

LangGraph splits memory differently: a checkpointer for the thread, and [a store](https://docs.langchain.com/oss/python/langgraph/stores) for anything that should outlive it. You design what goes in each one.

### Where LangGraph goes further

LangGraph saves a snapshot of the graph after every step, so you can [rewind, edit state and replay](https://docs.langchain.com/oss/python/langgraph/use-time-travel) from that point. It has a built-in store for memory across conversations. It also fans out to parallel nodes and merges the results. It can run almost any LLM workflow, including ones with no conversation in them. Rasa is built for conversations, and is more opinionated about how they work.`,
  codeSideBySide: `A customer asks for a refund, checks on an order halfway through, then comes back to the refund. The refund needs a clear yes.

**LangGraph.** You write the detour, the way back and the confirmation:

\`\`\`python
class State(TypedDict):
    messages: Annotated[list[str], operator.add]
    paused: str | None
    order_id: str | None

def router(state: State) -> Command:
    return Command(goto=classify(state["messages"][-1]))

def detour(message: str) -> Command:  # the customer changed topic
    update = {"messages": [message], "paused": "refund"}
    return Command(goto="order", update=update)

def refund(state: State) -> Command:
    order_id = state.get("order_id")
    if not order_id:
        answer = interrupt("Which order should I refund?")
        if classify(answer) != "refund":
            return detour(answer)
        return Command(goto="refund", update={"order_id": answer})
    answer = interrupt(f"Refund {order_id}?")
    if classify(answer) != "refund":
        return detour(answer)
    done = [issue_refund(order_id)] if is_yes(answer) else []
    update = {"messages": done, "paused": None, "order_id": None}
    return Command(goto=END, update=update)

def order(state: State) -> Command:
    next_node = "resume" if state.get("paused") else END
    return Command(goto=next_node, update={"messages": [look_up_order()]})

def resume(state: State) -> Command:
    if is_yes(interrupt("Want to pick your refund back up?")):
        return Command(goto=state["paused"], update={"paused": None})
    return Command(goto=END, update={"paused": None, "order_id": None})

builder = StateGraph(State)
for node in (router, refund, order, resume):
    builder.add_node(node.__name__, node)
builder.add_edge(START, "router")
graph = builder.compile(checkpointer=InMemorySaver())
\`\`\`

**Rasa.** You write the refund skill, \`skills/refund/skill.md\`. The name, description and instructions are the standard part. [\`complete_when\`](https://rasa.com/docs/mantle/reference/skill-md#complete_when) and [\`tool_constraints\`](https://rasa.com/docs/mantle/reference/skill-md#tool_constraints) are what Rasa adds:

\`\`\`markdown
---
name: refund
description: Refund an order, return an item, get money back
complete_when:
  condition: >
    memory.refund.refund_issued == True
    or memory.refund.refund_declined == True
tool_constraints:
  - issue_refund:
      requires: "memory.refund.order_eligible == True"
      requires_confirmation:
        enabled: true
---

Ask which order the customer wants to refund, then check if it's eligible.
If it isn't, explain why, then record that the refund was declined.
\`\`\`

Order status is a second skill. There's no code for the detour, the way back or the confirmation, because those are built in.

Both versions leave out the business logic. LangGraph needs \`classify\`, \`is_yes\` and the order functions. Rasa needs its tools in \`tools.py\` and its fields declared in \`memory.yml\`, shown below.`,
  pickAIf: `Pick LangGraph if the agent is a workflow and your engineers want to own every step.

- The work isn't a conversation: research pipelines, document processing, background jobs.
- You need parallel branches, or want to rewind and replay from any step.
- You want a free, MIT-licensed library, and have the people to build and maintain the conversation handling.`,
  pickBIf: `Pick Rasa if customers talk to the agent, and you'd rather not build conversation handling yourself.

- People change topic, correct themselves and circle back, in chat or on a call.
- Some steps can't be skipped, like an eligibility check or a clear yes before money moves.
- It has to run on-premises or in your own cloud, with the model you choose.
- You want to start free. The free Developer Edition covers one agent, with up to 1,000 external conversations a month. [Enterprise](https://rasa.com/pricing) is priced on request.`,
  sharedConcerns: `Each one has its own way of thinking to learn. LangGraph has state channels, reducers, checkpointers and interrupts. Rasa has skills, memory, tool constraints and [ordered blocks](https://rasa.com/docs/mantle/build-guide/ordered-blocks).

Neither removes the hard part, which is deciding what the agent should do when a conversation goes sideways, and testing that it does. If the job is one model and two tools, plain Python is still the quickest way to start.`,
  lastDepthUpdate: "2026-12-23",
};

export default copy;
