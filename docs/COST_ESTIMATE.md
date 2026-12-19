# First release budget

Estimate in USD as of 2026-12-18. **Target incremental MVP cost is $0** with an existing subscription, personal computer and public learning repository. Labor, power, internet and the existing subscription are excluded. Account-specific limits remain unverified.

## Development and hosting

| Item | Extra cost | Assumption |
|---|---:|---|
| ChatGPT Plus / Codex | $0 | Stay within included usage, no credit purchases. Use GPT-6.3 Astra for key decisions when available |
| OpenAI API | $0 | Calls disabled including CI and browser |
| Data, Python, Three.js, Blender | $0 | Use open tools and data, retain license notices |
| Containers | $0 | Local Docker Engine on Linux without a hosted registry |
| CI and deployment | $0 | Standard Linux runner, GitHub Free, public repository, github.io URL |
| Monitoring | $0 | Actions probes and local logs |

**Verified at discovery.** [GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions) provides standard hosted runners free for public repositories. Avoid larger runners, excess artifacts and long retention. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) supports public projects on Free, up to 1 GB per site and a soft 100 GB monthly bandwidth limit. At 5 MB per cold load that allows roughly 20,000 loads before other traffic. No deployment occurred. For private source, evaluate [Cloudflare Pages Free](https://developers.cloudflare.com/pages/platform/limits/) and its 25 MiB per-file limit. Local development needs no hosting.

## Optional API experiment

[API billing is separate from ChatGPT](https://help.openai.com/en/articles/9039756). The [official pricing table](https://developers.openai.com/api/docs/pricing/) listed gpt-6.3-astra Standard Short up to 272,000 input tokens per request at $8 per million ordinary input tokens and $40 per million output tokens. Recheck before spending. Estimates exclude discounts, extra tools, taxes and regional premiums.

**Assumption.** Each attempt uses 3,000 billed input tokens including imagery and 500 output tokens including reasoning. Actual image cost depends on processing. Estimated cost per attempt is (3,000 × 8 + 500 × 40) / 1,000,000 = $0.044.

| Scenario | Estimate |
|---|---:|
| Five manually reviewed samples | $0.22 |
| Ten facades | $0.44 |
| All 97 footprints once | $4.27 |
| Three attempts for each of 97 objects | $12.80 |

The last case exceeds the proposed $10 cap. Avoid bulk processing. A description still requires modeling work. Image generation is outside these figures.

## Spending controls

- Default cap $0. After an explicit decision, start with $1 for a pilot and cap total spending at $10 within the suggested $10–15 range. Treat provider alerts as notifications only.
- Keep keys local and out of Git. Process sequentially. Cache by input hash, model version, prompt and response schema. Retain reusable Codex descriptions with provenance and record that they incurred no separate API call.
- On a miss, bound output and reserve the upper input and output estimate. Stop on unknown prices or insufficient remaining budget. Log object and request IDs, date, usage, rate, cost, status and balance. Keep timeouts reserved until reconciled. Disable automatic retries because repeats can incur charges.
- Expand only if the pilot saves measurable manual review time. Keep unconfirmed model output labeled as suggestions.
