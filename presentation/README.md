# DrugScope AI — interactive 3D talk

An interactive presentation of the DrugScope AI mini-project, built in the same
stack as the reference talk at https://github.com/KaidAkram/presentation_research_paper:
**React + TypeScript + Vite + Tailwind + three.js (@react-three/fiber / drei)**.
20 slides in four acts, each with its own live 3D scene behind the text.

## Run it

```bash
npm ci          # Node 22
npm run dev     # http://localhost:5173
npm run build   # static site in dist/
```

`dist/` is a plain static folder: drop it on GitHub Pages, Netlify or open it
through any static server. `vite.config.ts` uses `base: './'`, so it works from
any sub-path.

## Controls

→ / Space next · ← previous · G overview · R reset camera · F fullscreen
(on the findings slide F filters kinase rules) · O superimposes the two
molecules on the lead slide · M morphs the cloud between PCA and Tanimoto space.
Drag to orbit any cloud, molecule or bar chart.

## Where the numbers come from

* Slide text and all project figures: `rapport_ml_mini_projet.pdf` and
  `DrugScope_AI_presentation_v6.html`.
* `public/data/rules.json` — the 317 findings, support and lift read back out of
  the v6 scatter plot, so these are the project's own results.
* `public/data/enrich.json` — the eight kinase fold-enrichments from v6.
* `public/data/molecules.json` — RDKit MMFF94 conformers. Tofacitinib and the
  Tier B candidate CHEMBL1969879 (structure reconstructed from the v6 figure;
  Tanimoto 0.797 against Tofacitinib, which matches the 0.80 in the report).
* `public/data/space.json` — **not** the project's 54,949-molecule Ward run. The
  result files (`embedding_coordinates.npy`, `ward_labels.csv`,
  `clustering_molecules.csv`, the fingerprints) are not in the shared project
  folder, so the same method (ECFP4 → Nyström Tanimoto kernel → Ward) was run
  live on 5,568 public ChEMBL kinase-assay compounds: ρ 0.336 under PCA(100) and
  0.839 under the kernel embedding, against 0.27 and 0.84 in the report. Replace
  this file (fields `t`, `p`, `c`, `y`, `sizes`, `rho`) with the real run to show
  the true 30 families.
