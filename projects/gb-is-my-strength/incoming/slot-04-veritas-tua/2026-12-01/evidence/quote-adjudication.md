# Quote adjudication — the 3 real defects + the one I retracted

Corpus: `data/bible/public-domain-russyn.json` @ Product `b3b054c`.
Every verdict below was re-derived by printing the **full** quote and the **full**
Synodal verse and comparing them character by character. No truncated prints.

---

## 1. 1 Cor 6:19–20 — quote ends early, no ellipsis  → REAL DEFECT

`src/components/article-pilots/serdce-telo/SerdceTeloBody.astro:45`
`src/content/articles/serdce-i-telo.mdx` (same quote)

Article:
> «Не знаете ли, что тела ваши суть храм живущего в вас Святого Духа, Которого имеете
> вы от Бога, и вы не свои? Ибо вы куплены дорогою ценою. Посему прославляйте Бога
> и в телах ваших» (1 Кор. 6:19–20)

Synodal 6:19–20:
> Не знаете ли, что тела ваши суть храм живущего в вас Святаго Духа, kоторого имеете
> вы от Бога, и вы не свои? Ибо вы куплены дорогою ценою. Посему прославляйте Бога и
> в телах ваших **и в душах ваших, которые суть Божии.**

Verdict: the quote stops at «в телах ваших». The final clause «и в душах ваших, которые
суть Божии» is dropped with no ellipsis. The article then glosses «Храм здесь — ναός»
on the strength of a sentence it presented as quoted whole.

RETRACTED claim: an earlier draft said the quote was "truncated to «И»". That was an
artifact of my own 110-character print truncation in the checker, not a source defect.

---

## 2. Deut 6:5 — Synoptic text under an Old-Testament reference  → REAL DEFECT

`src/components/article-pilots/skrytye-idoly/SkrytyeIdolyBody.astro:33`
`src/content/articles/skrytye-idoly-serdca.mdx:39`

Article (ref: «Втор. 6:5; ср. Мф. 22:37»):
> «возлюби Господа Бога твоего всем сердцем твоим, и всею душою твоею, и **всею крепостью твоею**»

Synodal Deut 6:5:
> и люби Господа, Бога твоего, всем сердцем твоим, и всею душею твоею и **всеми силами твоими**.

Where «всею крепостию» actually is: **Mark 12:30** and **Luke 10:27**.
Matthew 22:37 (= the «ср.» ref) has «всем разумением твоим» — also not «крепостью».

Internal contradiction inside the same slot, same verse:
- correct: `ChtoBibliyaBody.astro:46`, `chto-bibliya-nazyvaet-serdcem.mdx:65` → «…и всеми силами твоими»

---

## 3. Heb 3:12–13 — Ps 94:8 formula under a Hebrews reference  → REAL DEFECT

`src/components/article-pilots/chto-bibliya-nazyvaet-serdcem/ChtoBibliyaBody.astro:63`
`src/content/articles/chto-bibliya-nazyvaet-serdcem.mdx:99`

Article:
> *ожесточено* — Писание вновь и вновь предупреждает: «не ожесточите сердца вашего» (Евр. 3:12–13)

Synodal Heb 3:12: Смотрите, братия чтобы не было в ком из вас сердца лукавого и неверного,
                дабы вам не отступить от Бога живого.
Synodal Heb 3:13: Но наставляйте друг друга каждый день доколе можно говорить "ныне",
                чтобы кто из вас не ожесточился, обольстившись грехом.
Synodal Ps 94:8: "не ожесточите сердца вашего, как в Мериве, как в день искушения в пустыне,

Verdict: «не ожесточите сердца вашего» is Ps 94:8, which Heb 3 quotes in vv. 7–11 and
paraphrases in 12–13. Mitigating: the lead-in «Писание вновь и вновь предупреждает»
signals a summary, not a verbatim quote. Class: summary formula under a verse reference.

---

## 4. 2 Pet 1:21 — RETRACTED, not a defect

`src/components/nagornaya/chast-4/NagornayaChast4SectionIX.astro:13`
`src/components/nagornaya/chast-4/NagornayaChast4MainShell.astro:183`

Text:
> **Бельгийское исповедание** (1561 г.) в Статье 3 возвращает нас к суверенному
> источнику: «Мы исповедуем, что Слово Божье пришло не по воле человека, но что святые
> мужи Божьи говорили, будучи движимы Духом Святым» (2 Пет 1:21).

The attribution is present, explicit and precedes the quotation. «(2 Пет 1:21)» follows
the confession as its Biblical ground, and it is accurate: Belgic Confession Art. 3 does
paraphrase 2 Pet 1:21. No reader is told the confession is Scripture.

Residual observation (P3, typography only): the reference sits in the slot where this
publication normally puts the *source* of a quotation, so on a narrow screen it can be
misread. That is a layout question, filed as D-10 — not a citation violation.

---

## Net

3 real defects, 22 non-defects, out of 25 automated FAILs.
The automated checker's failure modes, in order of frequency:
edition spelling («Святаго»), Greek glosses inside a Russian quote, pious paraphrase,
and Synoptic/Old-Testament overlap.
