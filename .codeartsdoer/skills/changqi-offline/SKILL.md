---
name: changqi-offline
description: 在本机复核常启的办事指引、奖项澄清和离线回归用例。
---

在 Changqi 目录检查 web/engine.js 和 web/ui.js 中的 awardChoice、focusStep 和 awardPanel。用 tests/offline.mjs 核对校级与国家奖学金、实时金额和名单的处理差异。若修改规则，先添加能复现问题的用例，再运行 node tests/all.mjs 与 node build.mjs。分别报告原有测试与新增检查结果。只处理本地代码，不调用云端服务、安装依赖或开通资源。
