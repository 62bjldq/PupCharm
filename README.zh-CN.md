# PupCharm · 狗狗的 AI 照护日记

**由 [Niko (Dongqing) Li · @62bjldq](https://github.com/62bjldq) 独立设计并开发**

记录狗狗的日常，问问最近有什么变化。AI Agent 可以按需调取过去的日记，PupCharm 会核对回答和引用。

**[探索 AI Agent](https://62bjldq.github.io/PupCharm/?lang=zh#agent)**　·　[▶ 播放完整演示 · 1:10](https://62bjldq.github.io/PupCharm/?lang=zh&watch=walkthrough)　·　[产品设计](https://62bjldq.github.io/PupCharm/?lang=zh#product)　·　[English](README.md)

[![PupCharm 里的 Max 日记与带引用的回答，点封面播放完整演示](media/cover.jpg)](https://62bjldq.github.io/PupCharm/?lang=zh&watch=walkthrough)

## AI Agent 架构

模型可以决定是否补读历史。PupCharm 负责提供资料、核对日期和数值，并把回答连回可查的来源。没有相应记录或遇到紧急情况时，应用直接在本地处理。

<picture>
  <source media="(max-width: 800px)" srcset="media/agent-architecture-mobile.zh-CN.svg">
  <img src="media/agent-architecture.zh-CN.svg" alt="PupCharm 先判断如何处理，再检索资料。模型可请求补读历史，应用核对回答和引用。缺少记录或遇到紧急情况时在本地处理。" width="1120">
</picture>

[切换五个问题，查看各自走过的路径](https://62bjldq.github.io/PupCharm/?lang=zh#agent) · [查看决策回放](https://62bjldq.github.io/PupCharm/?lang=zh#recorded)

## 狗狗最近有什么变化？依据是什么？

主人可以随手记下观察，把活动和睡眠与狗狗自己过去的记录对照，再点开 AI 回答引用的日记，核对日期和内容。记录不足时，PupCharm 会说明还缺什么。

- **记录观察**　主人点选[吃得少](media/note.png)，留下[带日期的记录](media/entry.png)，原因可以留空。
- **对照狗狗自己的历史**　回看[七晚睡眠](media/sleep.png)或[每天的活动](media/activity.png)，看看这一天与平时有什么不同。
- **核对回答**　[点开引用](media/sources.png)，查看 AI 引用了哪些日记和护理资料。
- **修正单日记录**　[修改雨天的日记](media/editor.png)，此前读数和主人对平时活动量的估计保持不变。
- **分清计划和实际发生的事**　[调整散步计划](media/plans.png)后，这次散步仍需确认是否完成。
- **优先处理紧急情况**　常规建议暂停，[兽医摘要](media/vet.png)保留狗狗自身的记录和日期，不带入群体统计。

## 三项设计取舍

1. **把今天的变化和平时的习惯分开**　雨天的活动记录是 30 分钟，主人估计 Max 平时每天活动 240 分钟。主人需要多填一个数，才能分别回答两个问题。今天和过去相比怎么样？平时的习惯和同类犬相比怎么样？ [查看两组参照 ↗](https://62bjldq.github.io/PupCharm/?lang=zh#comparison)

2. **让 Agent 按需补读历史**　每次都读历史，实现起来更简单。让模型按需选择后，12 个配对情景的证据读取从 11 次降到 9 次，模型调用次数相同。程序还要核对每个关于变化的判断，确保它有带日期的记录支持。 [核对两种策略 ↗](https://62bjldq.github.io/PupCharm/?lang=zh#evaluation)

3. **让程序核对模型的判断**　只允许采用程序能核对的判断，会限制模型自由作答的范围。另一次运行中，模型把 120 分钟判断为低于 90 分钟。程序拒绝了这个判断，改用本地结果。 [亲手核验这次误判 ↗](https://62bjldq.github.io/PupCharm/?lang=zh#model-error)

## 回答里的引用从哪里来？

[![本机模型回答毛发护理问题的过程](media/trace.jpg)](https://62bjldq.github.io/PupCharm/?lang=zh&watch=cited-answer)

[▶ 观看问答与引用 · 0:15](https://62bjldq.github.io/PupCharm/?lang=zh&watch=cited-answer) · [查看核验代码](checks/review.js)

系统在 DuckDB 内存会话中保存日记。RAG 对本次问题使用预存向量检索知识卡，其他措辞可以走本地文本匹配。

同样是毛发问题，问「怎么办」时，检索知识卡并核对当前日记即可。问「变化了多少」时，模型请求了额外的历史资料，应用会核对日期与引用。缺少相应记录、问题无关或需要紧急分流时，程序可以在本地结束。

[▶ 观看两组比较 · 0:22](https://62bjldq.github.io/PupCharm/?lang=zh&watch=two-comparisons) · [打开带三条引用的回答](media/dual.png)

当天活动 30 分钟，低于 Max 此前七天的平均 90 分钟。主人估计平常每天活动 240 分钟，高于 Dog Aging Project 同类犬调查中位数 120 分钟。两组参照各自核对，群体数值仅作背景。

2026 年 12 月 16 日，本机 Qwen 2.5 7B 在两种策略下分别运行了相同的 [12 个情景](evidence/record.js)。两种策略都符合 12 项预期，其中 6 项由模型回答并通过核验，另 6 项在本地处理。允许模型决定是否补读历史后，逻辑证据读取从 11 次降到 9 次。模型调用仍为 12 次。这次小样本评测没有验证提速、成本或临床效果。

[另一次失败记录](media/error-review.png)展示了核验的价值。模型把 120 分钟说成低于 90 分钟，系统拒绝采纳该判断并启用本地回答。这次记录不在 12 个配对情景内。

## 亲手核对

[在线打开交互展示](https://62bjldq.github.io/PupCharm/?lang=zh)，查看产品界面、回放 Agent 决策或核对数值比较。离线查看时可打开本地副本里的 `index.html`。视频来自连接本机模型的真实演练，日记内容为模拟情景。

用 Node.js 24 可运行独立检查，无需安装项目依赖。

```sh
node --test checks/review.test.cjs checks/walk.test.cjs
```

另有一段独立编写的[散步工具调用示例](checks/walk.cjs)。本机已有 Ollama 和 qwen2.5:7b 模型时，运行以下命令即可查看模型何时查日记、何时依据不足。也可以直接阅读[已录下的结果](evidence/walk.json)。

这段独立示例第一次运行时，模型试图把散步计划当作完成证据，核验器拒绝采纳。把选择资料和判断是否完成拆开后，模型连续两轮都区分了空记录和已经完成的散步。

```sh
node checks/walk.cjs
```

本目录只含案例、记录与独立核验工具。完整应用、硬件集成、核心评分和原知识库未随包分发。

## 关于这件作品

Niko (Dongqing) Li 负责主人和照护人的交互设计、数据模型、检索、Agent 决策、核验与评测。AI 工具辅助了实现、测试和文档。

这套应用曾以 **PawPass** 的名称在小组课程项目中展示。完整演示沿用当时的录屏，画面中的产品名已更新。

© 2026 Niko (Dongqing) Li. All rights reserved. [使用范围与署名](NOTICE.md)
