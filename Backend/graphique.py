
import joblib
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split

print("Debut du programme...")

df = pd.read_csv("student-mat.csv", sep=";")

bundle = joblib.load("model.pkl")
model = bundle["model"]
features = bundle["features"]

X = df[features]
y = df["G3"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

y_pred = model.predict(X_test)

plt.figure(figsize=(10, 6))
plt.scatter(y_test, y_pred)
plt.plot([0, 20], [0, 20], linestyle="--")

plt.xlabel("Notes reelles (G3)")
plt.ylabel("Notes predites")
plt.title("Comparaison des notes")
plt.xlim(0, 20)
plt.ylim(0, 20)
plt.grid()

plt.savefig("comparaison.png")
print("Image enregistree avec succes !")

plt.show()
