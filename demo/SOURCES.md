# QADME-Tox source check

## What visitors see

The site opens with HIA selected. The molecular demo, archive and published table have independent controls. The demo and published table retain all four endpoints. The archive lists HIA, CARC and DILI, which have local simulator outputs. The website never infers a missing metric from the appearance of a plot.

| Evidence | Verified scope | Limits |
|---|---|---|
| [JCIM manuscript](https://doi.org/10.1021/acs.jcim.3c01079) | All 64 fold entries match Table 2 on page 6480. The eight website figure files match the PDF image pixels. | Only Table 2 supplies four fold-level metrics for all tasks, for 16 features and noisy QASM. Figures 4–6 compare other settings. |
| Local Chemistry folder | Rebuilding the archive from 34 metric files and 32 ROC files reproduced the exported archive. All 160 curve areas agreed with saved AUC within 0.0001. | No raw split identifiers connect these runs to those in the article. Accuracy is inferred from column 1 for headerless HIA files using the error complement and labeled files. |
| [Dataset repository](https://github.com/deepquantum88/ADME-toxicity-properties-/tree/5b0521fd153b9ba9890d25a9336cf705e60f7168) and [author fork](https://github.com/Mandeepsaggi90/ADME-toxicity-properties-/tree/5b0521fd153b9ba9890d25a9336cf705e60f7168) | Same source commit, identical 16 CSV files and main.py. | main.py includes data acquisition and fingerprint generation. It does not provide the original trained QSVC, fold IDs or a full script to reproduce the paper. |
| Browser demo | Rebuilding from the author fork reproduced models.js, all 64 molecular images and the training and test matrices. The JavaScript decision scores match scikit-learn for all 64 examples. | New ideal two-qubit models with class weighting and train-only PCA and scaling. The paper uses four-fold validation and reports SMOTE for three tasks. The BBBP notebook and BBBP CSV address another task. |

## Published means

Unweighted averages of the four printed values, rounded half up. The website reuses this single table for the three 16-feature noisy-QASM archive cells labeled Table 2.

| Task | Accuracy | Precision | Recall | F-score |
|---|---:|---:|---:|---:|
| HIA | 87.20% | 75.10% | 84.60% | 79.38% |
| CARC | 79.95% | 88.65% | 79.40% | 83.73% |
| DILI | 80.33% | 82.63% | 79.65% | 78.60% |
| CYP2D6 | 71.28% | 79.28% | 72.00% | 75.28% |

## Differences that require original experiment records to resolve

1. Section IV.A reports HIA counts of 432 positive and 224 negative after resampling. The GitHub hia_16comp_y.csv has 448 positive and 224 negative. Both the paper's original counts and the unresampled train/test files give 448 positive and 72 negative. The demo uses those original train/test files.
2. The article reports HIA 16-feature ROC AUC of 0.954 for statevector and 0.955 for QASM. The saved mean curves give 0.9448 and 0.9453. CARC has the same issue, with 0.942 and 0.934 in the text versus 0.9221 and 0.9240 in the files. Different runs or averaging methods could contribute. The available records cannot establish why. ROC AUC is a different metric from accuracy.
3. For DILI folds 1, 2 and 4 the standard harmonic means of the printed precision and recall are approximately 0.768, 0.837 and 0.857. Table 2 lists 0.727, 0.818 and 0.817. These differences exceed rounding alone. Averaging conventions or the original predictions would be needed to explain them. The website preserves Table 2.
4. HIA QASM with four features has seven rows, including a repeated block. HIA statevector with eight features has eight rows. Both are shown in file order without assigning fold numbers or computing a single mean. The DILI 24-feature file duplicates the two-feature scores and falls outside the paper's 2/4/8/16 grid, so it is excluded from display. DILI QASM with eight features has accuracy rows but no matching ROC file.
5. The CYP2D6data folder uses liver filenames. The demo retains repository labels. One CARC test structure was identical to a training structure after canonicalization, so the demo evaluates 55 of 56 test rows.

## Checks

The 36 archive cells consist of 31 four-score CSV means, two ungrouped CSV displays and three Table 2 means. The branch includes regression checks in demo/assets/qadme/code/check-results.cjs and check.cjs. The exported raw source files remain unchanged. No experimental claim was independently replicated beyond the new demo models.
