import { useMemo } from "react";
import { useSelector } from "react-redux";
import { Plus, Trash2, Check, X, Percent } from "lucide-react";
import Topbar from "../../components/layout/Topbar";
import Button from "../../components/ui/Button";
import useLocalState, { uid } from "./useLocalState";
import styles from "./Campus.module.css";

const toInt = (v) => Math.max(0, Math.floor(Number(v) || 0));

/**
 * pct    = attended / total
 * skip   = classes you can miss and still stay at or above target
 * need   = consecutive classes you must attend to reach target
 */
const calcAttendance = (attended, total, target) => {
  if (!total) return { pct: 0, status: "empty" };
  const pct = (attended / total) * 100;
  if (pct >= target) {
    const skip = target > 0 ? Math.floor((100 * attended - target * total) / target) : Infinity;
    return { pct, status: "ok", skip };
  }
  if (target >= 100) return { pct, status: "impossible" };
  const need = Math.ceil((target * total - 100 * attended) / (100 - target));
  return { pct, status: "low", need };
};

const Ring = ({ pct, ok }) => {
  const r = 30, c = 2 * Math.PI * r;
  const color = ok ? "var(--color-success)" : "var(--color-danger)";
  return (
    <svg width="76" height="76" viewBox="0 0 76 76" className={styles.ringSvg}>
      <circle cx="38" cy="38" r={r} fill="none" stroke="var(--color-border)" strokeWidth="7" />
      <circle
        cx="38" cy="38" r={r} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(pct, 100) / 100)}
        transform="rotate(-90 38 38)" style={{ transition: "stroke-dashoffset 0.3s ease" }}
      />
    </svg>
  );
};

const Verdict = ({ res }) => {
  if (res.status === "empty") return <span className={styles.verdict} style={{ color: "var(--color-text-muted)" }}>No classes recorded yet.</span>;
  if (res.status === "impossible") return <span className={[styles.verdict, styles.bad].join(" ")}>A 100% target can't be reached after a missed class.</span>;
  if (res.status === "ok") {
    return (
      <span className={[styles.verdict, styles.good].join(" ")}>
        {res.skip > 0 ? `You can skip ${res.skip} more class${res.skip === 1 ? "" : "es"}.` : "On track. Don't miss the next class."}
      </span>
    );
  }
  return <span className={[styles.verdict, styles.bad].join(" ")}>Attend the next {res.need} class{res.need === 1 ? "" : "es"} to reach the target.</span>;
};

const Attendance = () => {
  const user = useSelector((s) => s.session.user);
  const [data, setData] = useLocalState("attendance", { target: 75, subjects: [] }, user?._id);
  const { target, subjects } = data;

  const setTarget = (v) => setData((d) => ({ ...d, target: Math.min(100, Math.max(1, toInt(v) || 1)) }));
  const addSubject = () =>
    setData((d) => ({ ...d, subjects: [...d.subjects, { id: uid(), name: `Subject ${d.subjects.length + 1}`, attended: 0, total: 0 }] }));
  const patch = (id, changes) =>
    setData((d) => ({
      ...d,
      subjects: d.subjects.map((s) => {
        if (s.id !== id) return s;
        const next = { ...s, ...changes };
        if (next.attended > next.total) next.total = next.attended; // attended can't exceed held
        return next;
      }),
    }));
  const remove = (id) => {
    const s = subjects.find((x) => x.id === id);
    if (!window.confirm(`Delete "${s?.name}"?`)) return;
    setData((d) => ({ ...d, subjects: d.subjects.filter((x) => x.id !== id) }));
  };

  const overall = useMemo(() => {
    const attended = subjects.reduce((a, s) => a + s.attended, 0);
    const total = subjects.reduce((a, s) => a + s.total, 0);
    const below = subjects.filter((s) => s.total && (s.attended / s.total) * 100 < target).length;
    return { attended, total, below, res: calcAttendance(attended, total, target) };
  }, [subjects, target]);

  return (
    <div className={styles.page}>
      <Topbar
        title="Attendance Calculator"
        actions={<Button size="sm" icon={<Plus size={14} />} onClick={addSubject}>Add Subject</Button>}
      />
      <div className={styles.content}>
        <div className={styles.stats}>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Overall</div>
            <div className={styles.statValue} style={{ color: overall.total ? (overall.res.pct >= target ? "var(--color-success)" : "var(--color-danger)") : undefined }}>
              {overall.total ? `${overall.res.pct.toFixed(1)}%` : "â€”"}
            </div>
            <div className={styles.statSub}>{overall.attended} of {overall.total} classes attended</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Target</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
              <input
                className={[styles.input, styles.num].join(" ")}
                style={{ width: 80, fontSize: "var(--font-size-xl)", height: 42, fontWeight: 700 }}
                type="number" min="1" max="100" value={target}
                onChange={(e) => setTarget(e.target.value)}
                aria-label="Target attendance percent"
              />
              <Percent size={18} style={{ color: "var(--color-text-muted)" }} />
            </div>
            <div className={styles.statSub}>Minimum required by your college</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Below target</div>
            <div className={styles.statValue} style={{ color: overall.below ? "var(--color-danger)" : undefined }}>{overall.below}</div>
            <div className={styles.statSub}>of {subjects.length} subject{subjects.length === 1 ? "" : "s"}</div>
          </div>
        </div>

        {subjects.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Percent size={22} /></div>
            <h3>No subjects yet</h3>
            <p>Add a subject, then mark each class Present or Absent. You'll see how many classes you can skip or must attend.</p>
            <Button onClick={addSubject} icon={<Plus size={14} />}>Add Subject</Button>
          </div>
        ) : (
          <div className={styles.subjectGrid}>
            {subjects.map((s) => {
              const res = calcAttendance(s.attended, s.total, target);
              return (
                <div key={s.id} className={[styles.panel, styles.subjectCard].join(" ")}>
                  <div className={styles.subjectHead}>
                    <input
                      className={[styles.input, styles.subjectName].join(" ")}
                      value={s.name}
                      onChange={(e) => patch(s.id, { name: e.target.value })}
                      aria-label="Subject name"
                    />
                    <button className={[styles.iconBtn, styles.danger].join(" ")} onClick={() => remove(s.id)} title="Delete subject">
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className={styles.ring}>
                    <Ring pct={res.pct} ok={res.status === "ok"} />
                    <div>
                      <div className={styles.ringPct}>{s.total ? `${res.pct.toFixed(1)}%` : "â€”"}</div>
                      <Verdict res={res} />
                    </div>
                  </div>

                  <div className={styles.counts}>
                    <label>
                      <span className={styles.countLabel}>Attended</span>
                      <input className={[styles.input, styles.num].join(" ")} type="number" min="0" value={s.attended}
                        onChange={(e) => patch(s.id, { attended: toInt(e.target.value) })} />
                    </label>
                    <label>
                      <span className={styles.countLabel}>Total held</span>
                      <input className={[styles.input, styles.num].join(" ")} type="number" min="0" value={s.total}
                        onChange={(e) => {
                          const total = toInt(e.target.value);
                          patch(s.id, { total, attended: Math.min(s.attended, total) });
                        }} />
                    </label>
                  </div>

                  <div className={styles.markRow}>
                    <Button size="sm" variant="secondary" icon={<Check size={14} />}
                      onClick={() => patch(s.id, { attended: s.attended + 1, total: s.total + 1 })}>Present</Button>
                    <Button size="sm" variant="secondary" icon={<X size={14} />}
                      onClick={() => patch(s.id, { total: s.total + 1 })}>Absent</Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Attendance;
