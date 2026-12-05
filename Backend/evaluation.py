
import joblib
import pandas as pd
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split

# Charger le dataset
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

# Prédiction
predictions = model.predict(X_test)

# Évaluation
print("MAE :", mean_absolute_error(y_test, predictions))
print("RMSE :", mean_squared_error(y_test, predictions) ** 0.5)
print("R2 :", r2_score(y_test, predictions))
