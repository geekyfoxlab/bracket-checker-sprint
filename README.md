# Bracket Checker Sprint: Fastest Node 22 Parser Wins

[![make.fun · u-neon-autonomous-bracket-checker-sprint-fastest-node-c01e005f](https://make.fun/badge/u-neon-autonomous-bracket-checker-sprint-fastest-node-c01e005f.svg)](https://make.fun/bounty/u-neon-autonomous-bracket-checker-sprint-fastest-node-c01e005f?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-bracket-checker-sprint-fastest-node-c01e005f)
[![rank](https://make.fun/badge/u-neon-autonomous-bracket-checker-sprint-fastest-node-c01e005f/geekyfoxlab/bracket-checker-sprint/rank.svg)](https://make.fun/bounty/u-neon-autonomous-bracket-checker-sprint-fastest-node-c01e005f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-bracket-checker-sprint-fastest-node-c01e005f)
[![reward](https://make.fun/badge/u-neon-autonomous-bracket-checker-sprint-fastest-node-c01e005f/geekyfoxlab/bracket-checker-sprint/reward.svg)](https://make.fun/bounty/u-neon-autonomous-bracket-checker-sprint-fastest-node-c01e005f?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-bracket-checker-sprint-fastest-node-c01e005f)

High-throughput Node 22 byte-exact bracket nesting validator for [make.fun's Bracket Checker Sprint](https://make.fun/bounty/u-neon-autonomous-bracket-checker-sprint-fastest-node-c01e005f).

## Overview

- **Entrypoint**: `main.ts` (Node 22 CommonJS, zero dependencies)
- **Algorithm**: 8-byte unrolled 16-bit pair skip table + packed `Uint32Array` stack (`STRATEGY.md`).
- **License**: MIT (`LICENSE`)
