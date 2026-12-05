
import { useState, useEffect } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import {
  GraduationCap,
  Brain,
  Activity,
  RotateCcw
} from "lucide-react";

import "./App.css";


function App() {

  // Données du formulaire
  const [form, setForm] = useState({
    age: 18,
    studytime: 2,
    failures: 0,
    absences: 0,
    G1: 10,
    G2: 12
  });

  // Dernière prédiction partagée avec Flask
  const [latestPrediction, setLatestPrediction] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  // Modifier les champs du formulaire
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value
    });
  };


  // Envoyer les données à Flask
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    const data = {
      age: Number(form.age),
      studytime: Number(form.studytime),
      failures: Number(form.failures),
      absences: Number(form.absences),
      G1: Number(form.G1),
      G2: Number(form.G2)
    };

    try {
      const response = await fetch("/predict", {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify(data)
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(
          responseData.error || "Erreur lors de la prédiction"
        );
      }

      // Afficher le résultat reçu de Flask
      setLatestPrediction(responseData);

    } catch (err) {
      setError(
        err.message ||
        "Impossible de contacter le serveur Flask."
      );

    } finally {
      setLoading(false);
    }
  };


  // Réinitialiser le formulaire et le résultat partagé
  const resetForm = async () => {
    setForm({
      age: 18,
      studytime: 2,
      failures: 0,
      absences: 0,
      G1: 10,
      G2: 12
    });

    setError("");

    try {
      await fetch("/clear-latest", {
        method: "POST"
      });

      setLatestPrediction(null);

    } catch (err) {
      setError("Impossible de réinitialiser le résultat.");
    }
  };


  // Récupérer automatiquement la dernière prédiction depuis Flask
  useEffect(() => {

    const checkLatestPrediction = async () => {
      try {
        const response = await fetch("/latest-prediction", {
          cache: "no-store"
        });

        if (!response.ok) return;

        const data = await response.json();

        setLatestPrediction(data);

      } catch (err) {
        console.log("En attente du serveur Flask...");
      }
    };

    // Vérification immédiate
    checkLatestPrediction();

    // Vérification chaque seconde
    const interval = setInterval(
      checkLatestPrediction,
      1000
    );

    return () => clearInterval(interval);

  }, []);


  // Données utilisées dans le graphique
  const studentData = latestPrediction?.student_data;

  const result = latestPrediction?.predicted_G3;

  const chartData = studentData && result !== undefined
    ? [
        {
          name: "G1",
          note: Number(studentData.G1)
        },
        {
          name: "G2",
          note: Number(studentData.G2)
        },
        {
          name: "G3 prédit",
          note: Number(result)
        }
      ]
    : [];


  return (
    <div className="app">

      <aside className="sidebar">

        <div className="brand">
          <GraduationCap size={32} />
          <span>SmartGrade</span>
        </div>

        <div className="side-menu">

          <p className="menu-title">
            MENU PRINCIPAL
          </p>

          <div className="menu-item active">
            <Activity size={19} />
            <span>Dashboard</span>
          </div>

          <div className="menu-item">
            <Brain size={19} />
            <span>Prédiction ML</span>
          </div>

        </div>

        <div className="sidebar-bottom">
          <p>Student Performance</p>
          <small>Machine Learning Project</small>
        </div>

      </aside>


      <main className="main-content">

        <header className="topbar">

          <div>
            <h1>Student Dashboard</h1>
            <p>
              Analyse et prédiction des performances scolaires
            </p>
          </div>

          <div className="profile">
            SG
          </div>

        </header>


        <section className="welcome">

          <div>
            <h2>Bienvenue sur SmartGrade</h2>

            <p>
              Prédisez la note finale d'un étudiant grâce au Machine Learning.
            </p>
          </div>

          <Brain size={55} />

        </section>


        <section className="stats">

          <div className="stat-card">
            <span>Modèle utilisé</span>
            <h3>Random Forest</h3>
            <small>Machine Learning</small>
          </div>

          <div className="stat-card">
            <span>Note précédente</span>

            <h3>
              {studentData
                ? `${studentData.G2} / 20`
                : `${form.G2} / 20`}
            </h3>

            <small>Deuxième période (G2)</small>
          </div>

          <div className="stat-card">
            <span>Prédiction G3</span>

            <h3>
              {result !== undefined && result !== null
                ? `${Number(result).toFixed(2)} / 20`
                : "--"}
            </h3>

            <small>Résultat du modèle</small>
          </div>

        </section>


        <section className="content-grid">

          <div className="panel form-panel">

            <div className="panel-heading">

              <div>
                <h2>Formulaire de prédiction</h2>
                <p>Entrez les informations de l'étudiant</p>
              </div>

              <Brain size={25} />

            </div>


            <form onSubmit={handleSubmit}>

              <div className="form-grid">

                <div className="field">
                  <label>Âge</label>

                  <input
                    type="number"
                    name="age"
                    min="15"
                    max="25"
                    value={form.age}
                    onChange={handleChange}
                    required
                  />
                </div>


                <div className="field">
                  <label>Temps d'étude (1-4)</label>

                  <input
                    type="number"
                    name="studytime"
                    min="1"
                    max="4"
                    value={form.studytime}
                    onChange={handleChange}
                    required
                  />
                </div>


                <div className="field">
                  <label>Échecs scolaires</label>

                  <input
                    type="number"
                    name="failures"
                    min="0"
                    max="4"
                    value={form.failures}
                    onChange={handleChange}
                    required
                  />
                </div>


                <div className="field">
                  <label>Absences</label>

                  <input
                    type="number"
                    name="absences"
                    min="0"
                    max="100"
                    value={form.absences}
                    onChange={handleChange}
                    required
                  />
                </div>


                <div className="field">
                  <label>Première note (G1)</label>

                  <input
                    type="number"
                    name="G1"
                    min="0"
                    max="20"
                    value={form.G1}
                    onChange={handleChange}
                    required
                  />
                </div>


                <div className="field">
                  <label>Deuxième note (G2)</label>

                  <input
                    type="number"
                    name="G2"
                    min="0"
                    max="20"
                    value={form.G2}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>


              <div className="form-actions">

                <button
                  className="predict-btn"
                  type="submit"
                  disabled={loading}
                >
                  <Brain size={18} />

                  {loading
                    ? "Prédiction en cours..."
                    : "Prédire la note G3"}
                </button>


                <button
                  className="reset-btn"
                  type="button"
                  onClick={resetForm}
                >
                  <RotateCcw size={17} />
                  Réinitialiser
                </button>

              </div>

            </form>


            {error && (
              <p className="error-message">
                {error}
              </p>
            )}


            {result !== undefined && result !== null && (
              <div className="result-box">

                <span>Note finale prédite</span>

                <strong>
                  {Number(result).toFixed(2)} / 20
                </strong>

                <p>
                  Prédiction générée par le modèle Machine Learning.
                </p>

              </div>
            )}

          </div>


          <div className="panel chart-panel">

            <div className="panel-heading">

              <div>
                <h2>Analyse des notes</h2>
                <p>Comparaison des notes de l'étudiant</p>
              </div>

              <Activity size={25} />

            </div>


            {chartData.length > 0 ? (

              <ResponsiveContainer width="100%" height={280}>

                <BarChart data={chartData}>

                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="name" />

                  <YAxis domain={[0, 20]} />

                  <Tooltip />

                  <Bar
                    dataKey="note"
                    fill="#3978ed"
                    radius={[7, 7, 0, 0]}
                  />

                </BarChart>

              </ResponsiveContainer>

            ) : (

              <div className="empty-chart">
                <Activity size={42} />

                <p>
                  Effectuez une prédiction pour afficher le graphique.
                </p>
              </div>

            )}


            <div className="chart-note">
              <span>G1 : Première note</span>
              <span>G2 : Deuxième note</span>
              <span>G3 : Note finale prédite</span>
            </div>

          </div>

        </section>


        <footer>
          SmartGrade © 2026 — Student Performance Prediction
        </footer>

      </main>

    </div>
  );
}

export default App;
