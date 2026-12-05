
import joblib
import pandas as pd
import matplotlib.pyplot as plt

from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error

# Charger les données
df = pd.read_csv("student-mat.csv", sep=";")

# Charger le modèle
bundle = joblib.load("model.pkl")
model = bundle["model"]
features = bundle["features"]

# Préparer les données
X = df[features]
y = df["G3"]

# Séparer les données
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# Prédictions
y_pred = model.predict(X_test)

# Calculer les résidus
residus = y_test - y_pred

# Calculer MSE
mse = mean_squared_error(y_test, y_pred)
print("MSE :", mse)

# Graphique résiduel
plt.figure(figsize=(10, 6))
plt.scatter(y_pred, residus)
plt.axhline(y=0, color="red", linestyle="--")

plt.xlabel("Notes prédites")
plt.ylabel("Résidus (notes réelles - notes prédites)")
plt.title("Graphique résiduel - Random Forest")
plt.grid()

plt.savefig("graphique_residuel.png")
print("Graphique résiduel enregistré avec succès !")

plt.show()
