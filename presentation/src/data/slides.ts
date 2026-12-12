export type Tone = 'cobalt' | 'moss' | 'amber' | 'navy'

export type Block =
  | { t: 'lead'; text: string }
  | { t: 'stats'; items: { v: string; l: string; tone?: Tone }[] }
  | { t: 'bullets'; items: { h: string; d: string; tone?: Tone }[] }
  | { t: 'note'; text: string; tone?: Tone }
  | { t: 'image'; src: string; caption?: string }
  | { t: 'rows'; items: { l: string; v: string; w: number; tone?: Tone }[] }

export type SceneId =
  | 'hero'
  | 'bits'
  | 'pipeline'
  | 'morph'
  | 'cloud'
  | 'hdbscan'
  | 'bars'
  | 'rules'
  | 'funnel'
  | 'lead'
  | 'pillars'
  | 'closing'

export type Slide = {
  id: string
  act: 1 | 2 | 3 | 4
  kicker: string
  title: string
  scene: SceneId
  dark?: boolean
  /** side the text panel sits on; 'full' centres it */
  side?: 'left' | 'right' | 'full'
  blocks?: Block[]
  hint?: string
}

export const ACTS: Record<number, string> = {
  1: 'Act I · The problem',
  2: 'Act II · Mapping chemical space',
  3: 'Act III · Rules, findings and leads',
  4: 'Act IV · What it is good for',
}

export const SLIDES: Slide[] = [
  {
    id: 'title',
    act: 1,
    kicker: 'National Higher School of Computer Science — Sidi Bel Abbès · 2026–2027',
    title: 'DrugScope AI',
    scene: 'hero',
    dark: true,
    side: 'full',
    hint: 'drag to turn the molecule · → to start',
  },
  {
    id: 'problem',
    act: 1,
    kicker: 'Why this project exists',
    title: 'A chemist’s three questions',
    scene: 'hero',
    dark: true,
    side: 'left',
    blocks: [
      {
        t: 'bullets',
        items: [
          { h: 'Which molecules are related?', d: 'Kinase inhibitors arrive as a flat table: molecule, target, potency. No families, no motifs.' },
          { h: 'Which chemistry goes with which kinase?', d: 'Nothing in the data states a rule. It has to be mined.', tone: 'moss' },
          { h: 'Which known drug suggests a new use?', d: 'Repurposing needs a neighbour with a measured activity.', tone: 'amber' },
        ],
      },
      { t: 'note', text: 'No labels anywhere, so every model in this work is unsupervised. Biology is used only after fitting, as evidence.' },
    ],
  },
  {
    id: 'data',
    act: 1,
    kicker: 'Data · ChEMBL',
    title: 'What goes in',
    scene: 'bits',
    side: 'left',
    blocks: [
      {
        t: 'stats',
        items: [
          { v: '54,949', l: 'unique parent compounds' },
          { v: '35,263', l: 'with measured biology', tone: 'moss' },
          { v: '71,063', l: 'aggregated activity rows', tone: 'amber' },
        ],
      },
      {
        t: 'rows',
        items: [
          { l: 'Annotation coverage before expansion', v: '1.6%', w: 1.6 },
          { l: 'After expansion over parent compounds', v: '64.2%', w: 64.2, tone: 'moss' },
        ],
      },
      { t: 'note', text: 'Each molecule becomes a 2,048-bit ECFP4 fingerprint, median 56 bits on.' },
    ],
  },
  {
    id: 'preprocessing',
    act: 1,
    kicker: 'Preprocessing',
    title: 'Three passes before any model',
    scene: 'pipeline',
    side: 'right',
    blocks: [
      {
        t: 'bullets',
        items: [
          { h: '1 · Standardise', d: '432 records modified: largest organic fragment, neutralised, canonical SMILES.' },
          { h: '2 · Deduplicate', d: '500 molecules merged into parents, 11 held out as unresolved.', tone: 'moss' },
          { h: '3 · Protect', d: '330 false structural items prevented by reading the structure, not the name.', tone: 'amber' },
        ],
      },
      { t: 'note', text: 'Two separate databases: structure 54,949 × 276 items, biology 35,263 × 981 items — joined only after fitting.' },
    ],
    hint: 'press → to run the pipeline',
  },
  {
    id: 'tanimoto',
    act: 2,
    kicker: 'The representation problem',
    title: 'Euclidean distance is the wrong ruler',
    scene: 'bits',
    side: 'right',
    blocks: [
      { t: 'lead', text: 'Tanimoto T(a,b) = |a ∩ b| / |a ∪ b| is a proper metric, but it is not Euclidean.' },
      {
        t: 'bullets',
        items: [
          { h: 'Raw bits mislead', d: 'Euclidean distance on 2,048 bits is dominated by how many bits are on — that is, by molecule size.' },
          { h: 'So the bits must become coordinates', d: 'and the choice of that transformation is the whole story of the clustering model.', tone: 'amber' },
        ],
      },
    ],
  },
  {
    id: 'faithfulness',
    act: 2,
    kicker: 'Faithfulness check · 20,000 random pairs',
    title: 'The space you cluster in decides everything',
    scene: 'morph',
    side: 'right',
    blocks: [
      { t: 'lead', text: 'Spearman ρ between true Tanimoto distance and distance in the working space. Low ρ means Ward is clustering a distorted copy of the chemistry.' },
      {
        t: 'stats',
        items: [
          { v: '0.27', l: 'PCA, 100 components (v1)', tone: 'amber' },
          { v: '0.84', l: 'Nyström Tanimoto kernel, 200 dims', tone: 'moss' },
        ],
      },
      { t: 'note', text: 'Drag the slider or hold M to morph the live cloud between the two spaces.' },
    ],
    hint: 'drag the slider · drag the cloud to orbit',
  },
  {
    id: 'ward',
    act: 2,
    kicker: 'Model 1 · Ward hierarchical clustering',
    title: '30 families, 300 series',
    scene: 'cloud',
    side: 'right',
    blocks: [
      {
        t: 'bullets',
        items: [
          { h: 'Nyström, 2,000 landmarks', d: 'Tanimoto kernel compressed to 200 coordinates, every point normalised to unit length.' },
          { h: 'Fitted on 12,000 molecules', d: 'Memory, not time, is the limit: Ward holds ~12 GB of distances at n = 54,949.', tone: 'amber' },
          { h: '89.5% agreement', d: 'The nearest-centre shortcut reproduces the true Ward label of 89.5% of sampled molecules.', tone: 'moss' },
        ],
      },
      { t: 'note', text: 'Click a family chip to isolate it in the cloud.' },
    ],
    hint: 'click a family · drag to orbit',
  },
  {
    id: 'no-k',
    act: 2,
    kicker: 'Choosing where to cut the tree',
    title: 'There is no optimal number of clusters',
    scene: 'cloud',
    side: 'left',
    blocks: [
      { t: 'lead', text: 'The Tanimoto silhouette rises monotonically from 0.007 at k = 5 to 0.111 at k = 300, with no peak and no long gap in the dendrogram.' },
      {
        t: 'bullets',
        items: [
          { h: 'A continuum, not islands', d: 'That absence of an optimum is itself the result: kinase chemical space has no separate islands.' },
          { h: '6 loose families flagged', d: '45% of molecules sit in clusters below 1.4× the random Tanimoto baseline. Reported, then excluded.', tone: 'amber' },
        ],
      },
    ],
  },
  {
    id: 'hdbscan',
    act: 2,
    kicker: 'Model 2 · UMAP(Jaccard) + HDBSCAN',
    title: 'The opposite failure mode',
    scene: 'hdbscan',
    side: 'right',
    blocks: [
      {
        t: 'stats',
        items: [
          { v: '1,090', l: 'clusters, median size 35' },
          { v: '6.03%', l: 'noise (40.11% with a linear reduction)', tone: 'moss' },
          { v: '83.9%', l: 'kinase target purity', tone: 'amber' },
        ],
      },
      { t: 'note', text: 'Five representations were tried first. A plain Tanimoto kNN beats HDBSCAN for repurposing: precision@1 33.71% against 7.87%.' },
    ],
  },
  {
    id: 'purity',
    act: 2,
    kicker: 'Post-hoc evidence · Fisher exact, BH q-values',
    title: 'Chemistry alone recovers biology',
    scene: 'bars',
    side: 'left',
    blocks: [
      { t: 'lead', text: 'Purity among the molecules actually tested, family by family. The clustering never saw a single biological label.' },
      { t: 'note', text: 'This shows coherence, not prediction.', tone: 'moss' },
    ],
    hint: 'drag to orbit the bars',
  },
  {
    id: 'enrichment',
    act: 3,
    kicker: 'Kinase enrichment',
    title: 'Families concentrate activity',
    scene: 'bars',
    side: 'left',
    blocks: [
      { t: 'lead', text: 'Fold enrichment: how many times more often a kinase is hit inside the family than across the whole dataset.' },
      { t: 'note', text: 'Counting only molecules measured on that kinase, with at least 15 potent molecules required to report a pair.' },
    ],
    hint: 'drag to orbit the bars',
  },
  {
    id: 'rules-intro',
    act: 3,
    kicker: 'Association rules · FP-Growth',
    title: 'Chemistry ⇒ biology, and never the reverse',
    scene: 'rules',
    side: 'left',
    blocks: [
      {
        t: 'bullets',
        items: [
          { h: 'Support', d: 'How often the pattern occurs inside its population.' },
          { h: 'Confidence', d: 'P(biology | chemistry), scored only over molecules actually measured on that kinase.', tone: 'moss' },
          { h: 'Lift', d: 'How many times more often than chance. Rules are ranked by lift, because a few items dominate support.', tone: 'amber' },
        ],
      },
      { t: 'note', text: 'Global model: 4 kinases with lift ≥ 3. Per-family model: 43.' },
    ],
  },
  {
    id: 'findings',
    act: 3,
    kicker: '24 coherent families · 21,396 molecules',
    title: '7,382 rules collapse into 317 findings',
    scene: 'rules',
    side: 'left',
    blocks: [
      { t: 'lead', text: 'Rules ending in the same consequent describe the same molecules in different words, so each group is kept as one finding.' },
      {
        t: 'stats',
        items: [
          { v: '14.3×', l: 'B-raf', tone: 'moss' },
          { v: '13.4×', l: 'Src', tone: 'moss' },
          { v: '11.4×', l: 'Nek1', tone: 'moss' },
        ],
      },
      { t: 'note', text: 'In family 5 alone, 402 rules reduce to 10 findings — 240 of them about LRRK2.' },
    ],
    hint: 'hover a finding · F filters kinase rules',
  },
  {
    id: 'leads',
    act: 3,
    kicker: 'Repurposing leads',
    title: 'From 500 hypotheses to 59 leads',
    scene: 'funnel',
    side: 'left',
    blocks: [
      { t: 'note', text: 'Hypotheses where the candidate was measured and is not potent are dropped: that is evidence against the lead.' },
    ],
    hint: 'each disc is a filter',
  },
  {
    id: 'lead',
    act: 3,
    kicker: 'Anatomy of a Tier B lead',
    title: 'One molecule, one kinase, one experiment',
    scene: 'lead',
    side: 'left',
    blocks: [
      {
        t: 'bullets',
        items: [
          { h: 'CHEMBL1969879', d: 'Never measured on JAK3. Same Ward family as the drug.', tone: 'amber' },
          { h: 'Tofacitinib', d: 'Recorded potent on JAK3, used for rheumatoid arthritis.', tone: 'moss' },
          { h: 'Shared rule', d: 'RING:c1ncc2cc[nH]c2n1 ⇒ JAK3 · family 20 · lift 4.5 · confidence 0.34 · Tanimoto 0.80' },
        ],
      },
      { t: 'note', text: 'A lead is a laboratory hypothesis, not evidence of activity.', tone: 'amber' },
    ],
    hint: 'drag either molecule · O overlays them',
  },
  {
    id: 'side-check',
    act: 3,
    kicker: 'Scaffold-disjoint side check',
    title: 'Do the rules predict potency?',
    scene: 'bars',
    side: 'left',
    blocks: [
      { t: 'lead', text: '80/20 split by Murcko scaffold, so no scaffold appears on both sides. 17,038 training and 4,358 test molecules.' },
      { t: 'note', text: 'Honest result: per-family rules do not predict better than global ones. Their value is readable rules and new leads.', tone: 'amber' },
    ],
    hint: 'drag to orbit',
  },
  {
    id: 'models',
    act: 4,
    kicker: 'Four models, four jobs',
    title: 'No single best model',
    scene: 'pillars',
    side: 'right',
    blocks: [
      {
        t: 'bullets',
        items: [
          { h: 'Ward', d: 'Navigate: 30 families, 300 series, every molecule assigned.' },
          { h: 'HDBSCAN + kNN', d: 'Nearest known drug: 1,090 clusters, 6.03% noise.', tone: 'moss' },
          { h: 'Global rules', d: 'Predictive baseline: ROC-AUC 0.706.', tone: 'cobalt' },
          { h: 'Per-family rules', d: 'Explain and propose: 317 findings, 59 leads.', tone: 'amber' },
        ],
      },
    ],
  },
  {
    id: 'platform',
    act: 4,
    kicker: 'DrugScope AI platform',
    title: 'Where a chemist actually works',
    scene: 'pillars',
    side: 'left',
    blocks: [
      { t: 'image', src: 'img/platform.jpg', caption: 'machinelearning2cs.netlify.app — Next.js front end, FastAPI serving the result tables and on-demand 3D chemistry' },
    ],
  },
  {
    id: 'limits',
    act: 4,
    kicker: 'Limitations',
    title: 'What this does not show',
    scene: 'closing',
    dark: true,
    side: 'left',
    blocks: [
      {
        t: 'bullets',
        items: [
          { h: 'Coverage', d: '45% of molecules sit in loose families and are excluded from the rules.' },
          { h: 'No clustering accuracy', d: 'There is no ground truth for chemical families.' },
          { h: 'Sparse diseases', d: 'Only 0.5% of molecules carry an indication.' },
          { h: 'Approximation', d: '2,000 landmarks; ρ = 0.58 on the closest 10% of pairs.', tone: 'amber' },
        ],
      },
      { t: 'note', text: 'Every lead needs a laboratory test.' },
    ],
  },
  {
    id: 'close',
    act: 4,
    kicker: 'Conclusion',
    title: 'A map, a rule book, and a short list',
    scene: 'closing',
    dark: true,
    side: 'full',
    blocks: [
      {
        t: 'stats',
        items: [
          { v: '30 / 300', l: 'families and series' },
          { v: '317', l: 'readable findings', tone: 'moss' },
          { v: '59', l: 'leads, 22 of them never measured', tone: 'amber' },
        ],
      },
      { t: 'note', text: 'Next: 4,000 landmarks and 400 dimensions · treat the loose 45% · compare Ward and HDBSCAN head to head · test the Tier B leads.' },
    ],
    hint: 'thank you — questions?',
  },
]
