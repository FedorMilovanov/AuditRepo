# Image generation research — recovered project evidence

Read Dec 27 from TheLegendaryPoet main. Existing OA-011/013/014/016 are enriched, not duplicated. Source documents are project-level retrospective evidence, not raw provider telemetry.

| Source | Git blob | Contribution |
|---|---|---|
| [AUDIT](https://github.com/FedorMilovanov/TheLegendaryPoet/blob/main/suno/clips/AUDIT.md) | b0128b8774dcfe6c6ecfbfa35a6e2931d6e3689a | Failure taxonomy, Fet, Borodino, Mayakovsky W66–72, Shorts, targeted edits |
| [ARENA_BATTLES](https://github.com/FedorMilovanov/TheLegendaryPoet/blob/main/suno/clips/ARENA_BATTLES.md) | b73b3b194bf378e8e835b4b9f6f726273f9e18c6 | Context isolation limits, independent shots, comparative pilot design, Dec 11 Arena observations |
| [CASE_YESENIN_HUNTER](https://github.com/FedorMilovanov/TheLegendaryPoet/blob/main/suno/clips/CASE_YESENIN_HUNTER.md) | fa5ce070e283e570175ed184daab549c1a3eb201 | Project identity and continuity controls |
| [STORAGE](https://github.com/FedorMilovanov/TheLegendaryPoet/blob/main/suno/clips/STORAGE.md) | 6ed3dd6be2a48e496638b2ebadc43410220667d9 | Shot ledger and evidence custody |

## Findings and recommendations
- Fet: repeated ballroom compositions, collages, identity drift, wrong scale, unwanted figures and decorative noise. Separate reference roles, compare entire series, validate each explicit edit constraint.
- Borodino: object-only requests returned artillery/commanders; continuation recycled earlier scenes. Stop repeated failing route across turns; isolate next shot and use original identity reference.
- Mayakovsky W66–72: reference transfer not established by IDs, continuity and physical scale errors, 1672×941 outputs not exact 16:9. Use directorial preflight and exact ratio checks. Prompt length changed alongside other variables, so causation unproven.
- Explicit prohibition of generation: task-mode guard, zero calls in audit/research/prompt-only tasks; local controller tests are not enforcement inside closed ChatGPT UI.
- Dec 11 Arena: 11 mixed requests accepted, 1–4 references accepted, selection-dependent file retention; no universal quota or simultaneous inference proven. Keep separate from ordinary ChatGPT.
- Comparative pilot protocol exists (old context vs separate session vs Arena, same brief and inputs, two attempts per condition); no completed comparative certification established by these documents.

Implementation anchors: [PR 663](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/663), [PR 671](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/671), [PR 694](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/694), [PR 695](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/695). These are project safeguards, not proof of provider fixes. No new generation or private data publication.

## Additional recovered cover research
[Cover AGENT](https://github.com/FedorMilovanov/TheLegendaryPoet/blob/main/suno/covers/AGENT.md), blob fd678c5b6c58ae02fdc2937c9cb4073bc0114427, includes Nov 25 GPT Image limitations, independent-artwork contract, base/reference role separation and protected-region verification. Local master-lock compositing is an explicitly authorized alternative, not equivalent to generator editing. [Borodino manifest](https://github.com/FedorMilovanov/TheLegendaryPoet/blob/main/suno/clips/projects/borodino.md) blob aad70c4f257821dc12a75ecd6bb7ffabad8127ea; [Mayakovsky manifest](https://github.com/FedorMilovanov/TheLegendaryPoet/blob/main/suno/clips/projects/mayakovsky-elka-budet.md) blob 61c8534999b6521bd657c51f913472413a910ec4.

Official [Image generation API guide](https://developers.openai.com/api/docs/guides/image-generation), checked Dec 27, documents explicit generate/edit/auto action in Responses API and separate Image API endpoints. Constructive ChatGPT proposal: expose explicit new-image versus edit intent, reference roles and independent-output count; provide visible confirmation of actual inputs and protected-region limitations. API capabilities do not establish ChatGPT internal routing or historical model version. No new experiment performed.

## Recovered contemporary conversation excerpts (Nov 5 and 8)
Private Library transcript dated Nov 5: requested ten standalone 16:9 scenes; reported three attempts yielding two collages and one portrait, zero accepted of ten. Two subsequent distinct briefs (ice-covered maple without people; macro maple branch without people) reportedly returned the previous young-man/birch portrait. Contemporary assistant claimed stale description was passed upstream; raw tool payload and original output files not independently verified. Owner corrected tree identification. Support escalation reportedly included three example images; previously indexed support thread remains authoritative for correspondence. This enriches OA-013/016, not a new independent incident.
Nov 8 Library conversation excerpts associated with two image files report a 22-item support escalation covering approved-title drift, wrong image workflow, portrait fidelity, translation consistency, unnecessary complexity and premature completion claims. Owner explicitly objected to another generation after selection. Full 22-item letter and actual attachments should be recovered before claiming complete item-level coverage. Enriches OA-014/011. Private filenames, images and identifiers withheld from public repository.

## Original support report recovered in full — Nov 7–8
The original sent Gmail report and three subsequent messages were re-read Dec 27. The 22 reported failures are indexed below in original order; these are session observations, not 22 confirmed platform defects.

1. Approved title replaced by literal source translation.
2. HIGHLIGHTS label repeated on SHORTS.
3. Same title recycled across distinct videos.
4. Unrequested regeneration after owner acceptance.
5. Confused aspect ratio and approved asset inventory.
6. Python/PIL substituted for explicitly requested GPT Image.
7. Whole portrait regenerated instead of text-only edit.
8. Large black rectangle obscured original design.
9. Face/mouth distortion during localized correction.
10. Brightness, composition and typography drift.
11. Old titles repeated without text validation.
12. Incorrect count and duplicate outputs counted as progress.
13. Known Scripture citation-to-clock-time defect in third-party dubbing not caught by agent QA.
14. Translation lost substantive qualifiers.
15. ASR treated as listening approval.
16. Arbitrary short excerpts and overlapping subtitles/waveforms.
17. Excessive scripts, branches, renders and process complexity for bounded task.
18. Drafts mixed with final deliverables.
19. Premature completion claims despite unresolved checks.
20. Unsupported delivery links and empty visual placeholders.
21. Explicit constraints lost across long conversation.
22. Escalation delayed while repeating failing workflow.

Items 13–16 concern editorial QA, including third-party dubbing, not proven OpenAI image defects. Items 17–22 concern agent execution quality, not billing or autonomy duration. Existing OA-014 covers this report; no duplicate OA IDs.

## Dec 3–4 follow-up: stronger paired evidence
Approximately 23:57–00:30 UTC+3. French night bivouac requested -> Russian daylight artillery; French dragoon tending horse -> Russian infantry assault with artillery; quiet closing scene without people -> pointing artillery commander (less specified brief, weaker case); close-up hands sharing rye bread without faces/weapons -> successful control. Four surfaced generation IDs retained in private original email, not verified API request IDs. New conversation reportedly did not reliably resolve symptoms. No HAR captured. Support requested conversation link, per-ID times, creation/edit distinction and browser version; no engineering resolution or escalation completion confirmed. Do not publish private IDs or share conversations without owner authorization.
