# PupCharm · An AI care journal for dogs

**Independently designed and built by [Niko (Dongqing) Li · @62bjldq](https://github.com/62bjldq)**

Keep a care journal for your dog. Ask what changed. The AI agent can request earlier notes, and PupCharm checks the answer against its sources.

**[Explore the AI Agent](https://62bjldq.github.io/PupCharm/#agent)**　·　[▶ Watch the walkthrough · 1:10](https://62bjldq.github.io/PupCharm/?watch=walkthrough)　·　[Product design](https://62bjldq.github.io/PupCharm/#product)　·　[简体中文](README.zh-CN.md)

[![PupCharm. Max’s journal and an AI answer with citations. Select the cover to watch the full walkthrough.](media/cover.jpg)](https://62bjldq.github.io/PupCharm/?watch=walkthrough)

## AI agent architecture

The model can ask for earlier records. PupCharm supplies the evidence, checks dates and figures, and links each answer to its sources. The app handles missing records and urgent events locally.

<picture>
  <source media="(max-width: 800px)" srcset="media/agent-architecture-mobile.svg">
  <img src="media/agent-architecture.svg" alt="The app routes questions and retrieves evidence. The local model can request history. The app verifies claims and cites sources. Missing records and urgent events take a local path." width="1120">
</picture>

[Explore five recorded paths](https://62bjldq.github.io/PupCharm/#agent) · [Follow a model decision](https://62bjldq.github.io/PupCharm/#recorded)

## What’s changed for my dog, and how do I know?

Owners can log what they notice, compare activity and sleep with their dog’s own history, and open the dated records behind an AI answer. When the journal lacks evidence, PupCharm tells them what’s missing.

| Design decision | What the owner can do | Why it matters |
|---|---|---|
| Record an observation | Log [“Ate less”](media/note.png) | The [dated note](media/entry.png) preserves what the owner saw without assuming a cause. |
| Compare with the dog’s own history | Inspect [seven nights of sleep](media/sleep.png) or [daily activity](media/activity.png) | A change can be read in the context of this dog’s usual pattern. |
| Make an answer easy to check | [Follow a citation](media/sources.png) | The owner can check which observations and care guidance support the answer. |
| Keep a correction local to one day | [Revise a rainy day](media/editor.png) | Earlier readings and the owner’s estimate of a typical day stay intact. |
| Distinguish plans from events | [Review a request to the sitter](media/plans.png) | Rescheduling a walk leaves completion unconfirmed. |
| Prioritize urgent reports | Open a [dated summary for the vet](media/vet.png) | Routine suggestions pause. Population figures stay out of the handoff. |

## Three design tradeoffs

1. **Give each comparison its own reference**　The journal shows 30 active minutes on a rainy day. Max’s owner estimates 240 on a typical day. Asking for that estimate adds a step, but it keeps one quiet day from distorting the comparison with other dogs. [Compare the two baselines ↗](https://62bjldq.github.io/PupCharm/#comparison)

2. **Let the agent request history**　Reading history every time is simpler. Letting the model choose reduced evidence reads from 11 to 9 across 12 paired scenarios. Model calls stayed at 12 per policy. The app still has to check for dated evidence whenever an answer describes a change. [Inspect the paired runs ↗](https://62bjldq.github.io/PupCharm/#evaluation)

3. **Give the app the final check**　The model has fewer ways to answer when it must choose claims the app can check. In a separate run, the model classified 120 minutes as lower than 90. The app rejected the comparison and used a local result. [Try the failed comparison ↗](https://62bjldq.github.io/PupCharm/#model-error)

## How does a question become a cited answer?

**Retrieval-augmented generation (RAG) · local LLM · DuckDB**

A session keeps Max’s journal in an in-memory DuckDB database. A correction survives a page reload within that session. In the recorded coat question, a stored question vector retrieves a guidance card. Unfamiliar wording uses local text matching, which limits semantic coverage.

“How can I make Max’s coat shinier?” and “How has Max’s coat changed?” start with the same care library. Only the second question requires two dated observations. The app selects the initial evidence. The local model can request an additional read, choose supported content or abstain. The app checks the resulting claims and citations before showing an answer.

[![A replay of one verified local Qwen answer, with two model calls, one evidence read and two source links.](media/trace.jpg)](https://62bjldq.github.io/PupCharm/?watch=cited-answer)

[▶ Watch the cited answer · 0:15](https://62bjldq.github.io/PupCharm/?watch=cited-answer) · [See the weekly checks](media/weekly.png) · [Open the answer](media/answer.png) · [Inspect the cited records](media/sources.png) · [Inspect the verification code](checks/review.js)

## How can Max have a quieter day and a more active routine?

The app keeps the questions separate. During the [recorded local model run · 0:22](https://62bjldq.github.io/PupCharm/?watch=two-comparisons), it checked each comparison before rendering [one answer with three references](media/dual.png).

| Input | Reference | Checked result |
|---|---|---|
| [30 min of recorded activity](media/activity.png) | 90 min, Max’s earlier seven-day mean | Lower |
| [240 min on a typical day](media/routine.png) | 120 min, the [Dog Aging Project](https://dogagingproject.org/open_data_access) survey median | Higher |

A separate run exposed an error. Asked about two comparisons together, the model classified **120 minutes as lower than 90**. The service rejected that choice and displayed a local answer. The interactive case study lets readers try the arithmetic check themselves.

[![Inspect a model error and try a different comparison](media/error-review.png)](media/error-review.png)

## What changed when history became optional?

On December 16, 2026, local Qwen 2.5 7B ran the same 12 scenarios under two policies. The fixed strategy reads extra history for eligible questions. The adaptive strategy lets the model decide when it needs that history.

| Measure | Fixed | Adaptive |
|---|---:|---:|
| Expected behaviors | 12 / 12 | 12 / 12 |
| Verified model answers | 6 | 6 |
| Cases handled locally | 6 | 6 |
| Model calls | 12 | 12 |
| Logical evidence reads | 11 | 9 |
| History reads | 5 | 3 |

Direct sleep and coat questions accounted for the difference. Model calls stayed equal. This small evaluation measured behavior and tool use. It cannot establish general accuracy, clinical effectiveness, cost or speed. [Inspect the paired observations.](evidence/record.js)

## Inspect the work

[Open the interactive case study](https://62bjldq.github.io/PupCharm/) to explore the screens, follow an Agent decision or check the recorded comparisons. For offline viewing, open `index.html` in a local copy. The videos show actual local model runs with a simulated journal.

Run the independent checks with Node.js 24. No package installation is required.

```sh
node --test checks/review.test.cjs checks/walk.test.cjs
```

For a small live experiment, use a local Ollama service with `qwen2.5:7b` already installed. The [walk example](checks/walk.cjs) asks whether a scheduled walk happened. The model chooses whether to read the log. The reviewer rejects an unsupported completion. [See the captured responses](evidence/walk.json).

In the first version of this isolated experiment, Qwen tried to use the plan as proof of completion. The check rejected the choice. Separating source selection from the final claim let the model distinguish an empty journal from a confirmed walk in two consecutive runs.

```sh
node checks/walk.cjs
```

The example uses three fixed situations and its own instructions. The full application, scoring implementation, device integration and original knowledge base are outside this repository.

## About the work

Niko (Dongqing) Li designed the owner and sitter experience and built the data model, retrieval, agent decisions, verification and evaluation. AI tools assisted with implementation, testing and documentation.

The application was presented as **PawPass** in a team course project. The original walkthrough appears here with the product name updated.

**© 2026 Niko (Dongqing) Li. All rights reserved.** [Use and attribution](NOTICE.md) · [Citation](CITATION.cff)
