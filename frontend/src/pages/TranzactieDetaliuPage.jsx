import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import TranzactieForm from "../components/TranzactieForm.jsx";
import {
  deleteTranzactie,
  fetchCategorii,
  fetchTranzactie,
  updateTranzactie,
} from "../api.js";
import { ETICHETE_TIP } from "../constants.js";
import styles from "./TranzactieDetaliuPage.module.css";

export default function TranzactieDetaliuPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tranzactie, setTranzactie] = useState(null);
  const [categorii, setCategorii] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editare, setEditare] = useState(false);

  useEffect(() => {
    let ignore = false;

    Promise.all([fetchTranzactie(id), fetchCategorii()])
      .then(([dateTranzactie, dateCategorii]) => {
        if (!ignore) {
          setTranzactie(dateTranzactie);
          setCategorii(dateCategorii);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  async function handleSave(modificari) {
    const actualizata = await updateTranzactie(tranzactie.id, modificari);
    setTranzactie(actualizata);
    setEditare(false);
  }

  async function handleDelete() {
    if (!window.confirm(`Ștergi „${tranzactie.titlu}”?`)) return;
    try {
      await deleteTranzactie(tranzactie.id);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <p className="info" data-testid="loading">
        Se încarcă detaliile...
      </p>
    );
  }

  if (error && !tranzactie) {
    return (
      <section className="panel">
        <p className="error" data-testid="error">
          Tranzacția nu a putut fi încărcată: {error}
        </p>
        <Link to="/">← Înapoi la listă</Link>
      </section>
    );
  }

  return (
    <section className={`panel ${styles.detail}`} data-testid="detail">
      <Link to="/" className={styles.back}>
        ← Înapoi la listă
      </Link>

      {editare ? (
        <>
          <h2>Editează tranzacția</h2>
          <TranzactieForm
            categorii={categorii}
            initial={tranzactie}
            onSubmit={handleSave}
            submitLabel="Salvează"
            resetDupaSalvare={false}
            arataStatus
          />
          <button
            type="button"
            className={styles.cancel}
            onClick={() => setEditare(false)}
          >
            Renunță
          </button>
        </>
      ) : (
        <>
          <h2
            className={tranzactie.achitat ? styles.done : undefined}
            data-testid="detail-title"
          >
            {tranzactie.titlu}
          </h2>

          <dl className={styles.fields}>
            <dt>Tip</dt>
            <dd>
              <span className={`badge badge-${tranzactie.tip}`}>
                {ETICHETE_TIP[tranzactie.tip] || tranzactie.tip}
              </span>
            </dd>

            <dt>Categorie</dt>
            <dd>{tranzactie.categorie_nume ?? "Fără categorie"}</dd>

            <dt>Status</dt>
            <dd>{tranzactie.achitat ? "Achitat" : "În așteptare (Activ)"}</dd>

            <dt>Creat la</dt>
            <dd>{new Date(tranzactie.created_at).toLocaleString("ro-RO")}</dd>
          </dl>

          {error && (
            <p className="error" data-testid="error">
              {error}
            </p>
          )}

          <div className={styles.actions}>
            <button
              type="button"
              className="btn"
              onClick={() => setEditare(true)}
              data-testid="detail-edit"
            >
              Editează
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={handleDelete}
              data-testid="detail-delete"
            >
              Șterge
            </button>
          </div>
        </>
      )}
    </section>
  );
}