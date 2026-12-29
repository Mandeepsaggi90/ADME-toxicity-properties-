"""Build portable two-qubit kernel SVMs from repository splits. No notebooks executed."""
import argparse, csv, json
from pathlib import Path
import numpy as np
from rdkit import Chem
from rdkit.Chem import Draw
from sklearn.decomposition import PCA
from sklearn.preprocessing import MinMaxScaler
from sklearn.svm import SVC
from sklearn.metrics import confusion_matrix
from threadpoolctl import threadpool_limits

OUT = Path(__file__).resolve().parent.parent
TASKS = dict(HIA="HIAdatasets/hia", CARC="CARC/carc",
             DILI="DILIdatasets/dili", CYP2D6="CYP2D6data/liver")


def read(path):
    rows = []
    with path.open(encoding="utf-8-sig", newline="") as f:
        for i, r in enumerate(csv.DictReader(f)):
            mol = Chem.MolFromSmiles(r["Drug"])
            if mol is None:
                print("Skipped invalid SMILES", path.name, i)
                continue
            fp = Chem.RDKFingerprint(mol, maxPath=7, fpSize=2048)
            rows.append((i, r["Drug_ID"], r["Drug"], int(float(r["Y"])),
                         mol, fp, Chem.MolToSmiles(mol)))
    return rows


def states(angles):
    """Two ZZFeatureMap repetitions with one entangling pair, up to global phase."""
    x, y = angles.T
    z = (np.pi-x)*(np.pi-y)
    phase = np.exp(2j*np.column_stack([0*x, x+z, y+z, x+y]))
    h = np.array([[1,1],[1,-1]])/np.sqrt(2)
    return (phase/2 @ np.kron(h,h))*phase


def fit(root, task, prefix):
    train, test = [read(root / "datasets" / (prefix+"_"+split+".csv"))
                   for split in ("train","test")]
    seen = {r[-1] for r in train}
    n0 = len(test)
    test = [r for r in test if r[-1] not in seen]
    rows = train + test
    n = len(train)
    X = np.array([list(r[5]) for r in rows], dtype=float)
    y = np.array([r[3] for r in rows])
    assert set(y) == {0,1}
    pca = PCA(n_components=2, svd_solver="full").fit(X[:n])
    pc = pca.transform(X)
    angles = MinMaxScaler((0,np.pi), clip=True).fit(pc[:n]).transform(pc)
    psi = states(angles)
    K = np.abs(psi @ psi[:n].conj().T)**2
    assert np.allclose(K[:n].diagonal(),1)
    clf = SVC(kernel="precomputed", class_weight="balanced", C=1).fit(K[:n],y[:n])
    margin = clf.decision_function(K)
    pred = clf.predict(K)
    assert np.array_equal(pred, margin>0)
    result = dict(prefix=prefix, excluded=n0-len(test), bias=clf.intercept_[0],
                  sv=np.column_stack([angles[clf.support_],clf.dual_coef_[0]]).tolist(),
                  variance=pca.explained_variance_ratio_.sum())
    for split, ids in [('train',range(n)),('test',range(n,len(rows)))]:
        cm = confusion_matrix(y[ids],pred[ids],labels=[0,1])
        result[split] = dict(cm=cm.tolist(), count=len(ids), examples=[])
        print(task, split, len(ids), cm.tolist(), 'overlap excluded', n0-len(test))
        # Alternate the first four rows of each class without filtering by prediction.
        pools = [[i for i in ids if y[i]==label][:4] for label in (1,0)]
        for pair in zip(*pools):
            for i in pair:
                idx, name, smiles, label, mol, fp, _ = rows[i]
                img = f"{task}-{split}-{idx}.png"
                Draw.MolToFile(mol,str(OUT/"images"/img),size=(540,290))
                result[split]['examples'].append(dict(id=idx,name=name,smiles=smiles,
                    y=label,img=img,active=list(fp.GetOnBits()),pc=pc[i].tolist(),
                    a=angles[i].tolist(),expected=margin[i]))
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("repo",type=Path)
    args = parser.parse_args()
    (OUT/"images").mkdir(exist_ok=True)
    with threadpool_limits(limits=1):
        models = {k:fit(args.repo,k,v) for k,v in TASKS.items()}
    (OUT/"models.js").write_text("const qModels = "+json.dumps(models,allow_nan=False)+";\n")

