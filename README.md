# QADME-Tox | ADME and toxicity prediction

[Browse the four datasets](datasets/) · [Explore the interactive project](demo/)

## DILI quantum SVM

[Open the executed notebook](demo/assets/qadme/code/DILI-QSVM/DILI-QSVM.ipynb) · [Read the five-page PDF](demo/assets/qadme/code/DILI-QSVM/DILI-QSVM.pdf) · [View the kernel matrix](demo/assets/qadme/code/DILI-QSVM/kernel.png) · [Dependencies](demo/assets/qadme/code/DILI-QSVM/requirements.txt)

This example uses the 16-qubit linear ZZ feature map with two repetitions from [Bhatia, Saggi and Kais (2023)](https://doi.org/10.1021/acs.jcim.3c01079). It simulates states locally and trains an SVM on their squared overlaps.

| Evaluation | Accuracy | ROC AUC |
| --- | ---: | ---: |
| GitHub split, 332 training and 95 test molecules | 71/95 (74.74%) | 0.8568 |
| Four new folds of the 427-row feature matrix | 79.39% | 0.8565 |

The matrix plot compares training molecules with one another (top) and test molecules with the training set (bottom). These are internal evaluations. The original fold assignments are unavailable. The paper reports noisy QASM metrics in Table 2. The browser demo uses two qubits.

Run the notebook in Python 3.11. Install the linked requirements in your Jupyter environment, restart the kernel and run all five cells in order. It reads local DILI CSVs when available and otherwise uses the pinned GitHub snapshot.

![DILI training and test kernel matrices](demo/assets/qadme/code/DILI-QSVM/kernel.png)
