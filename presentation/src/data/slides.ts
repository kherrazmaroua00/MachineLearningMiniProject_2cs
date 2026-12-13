export type Tone = 'cobalt' | 'moss' | 'amber' | 'navy'

export type Block =
  | { t: 'lead'; text: string }
  | { t: 'stats'; items: { v: string; l: string; tone?: Tone }[] }
  | { t: 'bullets'; items: { h: string; d: string; tone?: Tone }[] }
  | { t: 'note'; text: string; tone?: Tone }
  | { t: 'image'; src: string; caption?: string }
  | { t: 'rows'; items: { l: string; v: string; w: number; tone?: Tone }[] }
  | { t: 'steps'; items: { h: string; d: string; tone?: Tone }[] }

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
  | 'matrix'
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
    title: 'Three questions, no labels',
    scene: 'hero',
    dark: true,
    side: 'left',
    blocks: [
      {
        t: 'bullets',
        items: [
          { h: 'Which molecules are alike?', d: 'Kinase inhibitors arrive as a flat table: molecule, target, potency. No families, no motifs.' },
          { h: 'What makes a molecule hit a kinase?', d: 'Nothing in the data states a rule. It has to be mined.', tone: 'moss' },
          { h: 'Which known drug could be reused?', d: 'Repurposing needs a neighbour with a measured activity.', tone: 'amber' },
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
        t: 'steps',
        items: [
          { h: '1 · Standardise', d: '432 records modified: the largest organic fragment is kept, charges are neutralised and the SMILES is made canonical.', tone: 'cobalt' },
          { h: '2 · Deduplicate', d: '500 molecules merged into their parent compound, 11 held out as unresolved. A salt form and its parent are one molecule.', tone: 'moss' },
          { h: '3 · Protect', d: '330 false structural items prevented: the chlorine of a hydrochloride belongs to the counter-ion, not to the molecule.', tone: 'amber' },
        ],
      },
      { t: 'note', text: 'Two databases come out: structure 54,949 × 276 items, biology 35,263 × 981 items — joined only after fitting.' },
    ],
    hint: 'click a step, or press 1 · 2 · 3, to see it happen',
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
    kicker: 'Association rules · the common ground',
    title: 'What a rule is allowed to claim',
    scene: 'rules',
    side: 'left',
    blocks: [
      {
        t: 'bullets',
        items: [
          { h: 'Support', d: 'How often the pattern occurs in the population being mined.' },
          { h: 'Confidence', d: 'P(biology | chemistry). For a kinase it is scored only over molecules actually measured on it.', tone: 'moss' },
          { h: 'Lift', d: 'How many times more often than chance. Rules are ranked by lift, because a few items dominate support.', tone: 'amber' },
        ],
      },
      { t: 'note', text: 'Two databases, one direction: chemistry (FG, RING, PROP) ⇒ biology (TARGET, POTENCY, MOA, DIS). Never the reverse, so no biology can leak into a chemical pattern.' },
    ],
  },
  {
    id: 'model1',
    act: 3,
    kicker: 'Model 1 · global rules, whole dataset at once',
    title: 'The honest baseline',
    scene: 'rules',
    side: 'left',
    blocks: [
      {
        t: 'stats',
        items: [
          { v: '1,526', l: 'non-trivial chemistry rules, from 2,526 itemsets' },
          { v: '180', l: 'structure ⇒ biology rules, 180 of 180 significant at q < 0.05', tone: 'moss' },
          { v: '90.8%', l: 'mean tested confidence on kinase rules, against 8.3% ordinary confidence', tone: 'amber' },
        ],
      },
      { t: 'note', text: 'Validated on an 80/20 Murcko-scaffold hold-out: 95.9% of the biology rules keep lift ≥ 1.2 on unseen scaffolds (r = 0.87 for lift, 0.96 for confidence).' },
    ],
  },
  {
    id: 'model1-v2',
    act: 3,
    kicker: 'Model 1, enhanced · mined inside each population',
    title: 'Same algorithm, honest populations',
    scene: 'bars',
    side: 'left',
    blocks: [
      {
        t: 'bullets',
        items: [
          { h: '8,014 kinase rules over 136 kinases', d: 'Mined inside each kinase’s tested subset instead of all 35,263 rows. Max tested lift 4.04, against 1.23 before.' },
          { h: '383 disease and 38 mechanism rules', d: 'Mined among the 445 molecules with an indication and the 422 with a mechanism, so they are not diluted.', tone: 'moss' },
          { h: '314 non-redundant potency rules', d: '452 pruned to 314 when a simpler antecedent already reached the same lift.', tone: 'amber' },
        ],
      },
      { t: 'note', text: 'Bars: the CBA-style ensemble of potency rules, scored on unseen scaffolds against a 23% base rate.' },
    ],
    hint: 'drag to orbit',
  },
  {
    id: 'model2',
    act: 3,
    kicker: 'Model 2 · FP-Growth inside each Ward family',
    title: '7,382 rules collapse into 317 findings',
    scene: 'rules',
    side: 'left',
    blocks: [
      { t: 'lead', text: '24 coherent families, 21,396 molecules. Rules ending in the same consequent describe the same molecules in different words, so each group is kept as one finding.' },
      {
        t: 'stats',
        items: [
          { v: '43', l: 'kinases with a rule of lift ≥ 3 (4 in the global model)', tone: 'moss' },
          { v: '14.3×', l: 'B-raf, the strongest finding', tone: 'moss' },
          { v: '1.89', l: 'mean potency lift', tone: 'amber' },
        ],
      },
      { t: 'note', text: 'In family 5 alone, 402 rules reduce to 10 findings — 240 of them about LRRK2. Counting rules would overstate the evidence tenfold.' },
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
      {
        t: 'rows',
        items: [
          { l: 'kNN similarity hypotheses', v: '500', w: 100 },
          { l: 'Candidate in a coherent family', v: '331', w: 66 },
          { l: 'Shared rule with the known drug', v: '224', w: 45 },
          { l: 'Leads after merging duplicates', v: '59', w: 12, tone: 'moss' },
          { l: 'Tier B — never measured on that kinase', v: '22', w: 4.4, tone: 'amber' },
        ],
      },
      { t: 'note', text: 'The 17 candidates measured and found not potent are dropped: that is evidence against the lead.' },
    ],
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
    hint: 'drag either molecule · O superimposes them',
  },
  {
    id: 'side-check',
    act: 3,
    kicker: 'Scaffold-disjoint side check · ROC-AUC',
    title: 'Which rules predict potency?',
    scene: 'bars',
    side: 'left',
    blocks: [
      { t: 'lead', text: 'One 80/20 split by Murcko scaffold, no scaffold on both sides: 17,038 training and 4,358 test molecules, 20.8% of them potent.' },
      { t: 'note', text: 'Honest result: family rules do not predict better than global ones, and raw chemistry beats both. The value of model 2 is readable findings and new leads.', tone: 'amber' },
    ],
    hint: 'drag to orbit',
  },
  {
    id: 'models',
    act: 4,
    kicker: 'Four models, four jobs',
    title: 'No single best model',
    scene: 'matrix',
    side: 'right',
    blocks: [
      { t: 'lead', text: 'Each model answers one question well and the others badly, so the platform runs all four. The grid marks the tool to reach for.' },
      {
        t: 'bullets',
        items: [
          { h: 'Ward', d: 'Navigate: 30 families and 300 series, every molecule assigned.' },
          { h: 'HDBSCAN + kNN', d: 'Nearest known drug: 1,090 clusters, 6.03% noise, precision@1 33.71%.', tone: 'moss' },
          { h: 'Global rules', d: 'Predict: ROC-AUC 0.683 on unseen scaffolds.', tone: 'cobalt' },
          { h: 'Family rules', d: 'Explain and propose: 317 findings, 59 leads.', tone: 'amber' },
        ],
      },
    ],
    hint: 'drag to orbit the grid',
  },
  {
    id: 'platform',
    act: 4,
    kicker: 'DrugScope AI platform',
    title: 'Where a chemist actually works',
    scene: 'hero',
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
