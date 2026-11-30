import { useMemo } from "react";
import { useSelector } from "react-redux";
import { Plus, Trash2, GraduationCap } from "lucide-react";
import Topbar from "../../components/layout/Topbar";
import Button from "../../components/ui/Button";
import useLocalState, { uid } from "./useLocalState";
import styles from "./Campus.module.css";

const SCALES = {
  10: {
    label: "10-point",
    grades: [["O", 10], ["A+", 9], ["A", 8], ["B+", 7], ["B", 6], ["C", 5], ["P", 4], ["F", 0]],
  },
  4: {
    label: "4.0",
    grades: [["A+", 4.0], ["A", 4.0], ["A-", 3.7], ["B+", 3.3], ["B", 3.0], ["B-", 2.7], ["C+", 2.3], ["C", 2.0], ["C-", 1.7], ["D", 1.0], ["F", 0]],
  },
};

const newCourse = () => ({ id: uid(), name: "", credits: 3, grade: "" });
const newSemester = (n) => ({ id: uid(), name: `Semester ${n}`, courses: [newCourse()] });

/** Credit-weighted average. Courses without a grade or with 0 credits are skipped. */
const weightedGpa = (courses, scale) => {
  const points = Object.fromEntries(SCALES[scale].grades);
  let credits = 0, sum = 0;
  for (const c of courses) {
    const cr = Number(c.credits) || 0;
    if (!cr || !(c.grade in points)) continue;
    credits += cr;
    sum += cr * points[c.grade];
  }
  return { gpa: credits ? sum / credits : null, credits };
};

const Gpa = () => {
  const user = useSelector((s) => s.session.user);
  const [data, setData] = useLocalState("gpa", { scale: "10", semesters: [newSemester(1)] }, user?._id);
  const { scale, semesters } = data;
  const grades = SCALES[scale].grades;

  const setSemesters = (fn) => setData((d) => ({ ...d, semesters: fn(d.semesters) }));
  const patchSem = (sid, changes) => setSemesters((ss) => ss.map((s) => (s.id === sid ? { ...s, ...changes } : s)));
  const patchCourse = (sid, cid, changes) =>
    setSemesters((ss) => ss.map((s) => (s.id !== sid ? s : { ...s, courses: s.courses.map((c) => (c.id === cid ? { ...c, ...changes } : c)) })));
  const addCourse = (sid) => setSemesters((ss) => ss.map((s) => (s.id === sid ? { ...s, courses: [...s.courses, newCourse()] } : s)));
  const removeCourse = (sid, cid) => setSemesters((ss) => ss.map((s) => (s.id === sid ? { ...s, courses: s.courses.filter((c) => c.id !== cid) } : s)));
  const addSemester = () => setSemesters((ss) => [...ss, newSemester(ss.length + 1)]);
  const removeSemester = (sid) => {
    const s = semesters.find((x) => x.id === sid);
    if (!window.confirm(`Delete "${s?.name}" and its courses?`)) return;
    setSemesters((ss) => ss.filter((x) => x.id !== sid));
  };

  const changeScale = (next) => {
    if (next === scale) return;
    const hasGrades = semesters.some((s) => s.courses.some((c) => c.grade));
    if (hasGrades && !window.confirm("Grades are different on each scale, so switching will clear the grades you entered. Continue?")) return;
    setData((d) => ({
      scale: next,
      semesters: d.semesters.map((s) => ({ ...s, courses: s.courses.map((c) => ({ ...c, grade: "" })) })),
    }));
  };

  const perSem = useMemo(() => semesters.map((s) => weightedGpa(s.courses, scale)), [semesters, scale]);
  const overall = useMemo(() => weightedGpa(semesters.flatMap((s) => s.courses), scale), [semesters, scale]);
  const fmt = (v) => (v == null ? "â€”" : v.toFixed(2));

  return (
    <div className={styles.page}>
      <Topbar
        title="GPA Calculator"
        actions={<Button size="sm" icon={<Plus size={14} />} onClick={addSemester}>Add Semester</Button>}
      />
      <div className={[styles.content].join(" ")}>
        <div className={styles.stats}>
          <div className={styles.stat}>
            <div className={styles.statLabel}>CGPA</div>
            <div className={styles.statValue}>{fmt(overall.gpa)}<span style={{ fontSize: "var(--font-size-md)", color: "var(--color-text-muted)", fontWeight: 500 }}> / {scale === "10" ? "10" : "4.0"}</span></div>
            <div className={styles.statSub}>Across {semesters.length} semester{semesters.length === 1 ? "" : "s"}</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Credits counted</div>
            <div className={styles.statValue}>{overall.credits}</div>
            <div className={styles.statSub}>Only courses with a grade count</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Grading scale</div>
            <div className={styles.segmented} style={{ marginTop: 8 }}>
              {Object.entries(SCALES).map(([k, v]) => (
                <button key={k} type="button" className={scale === k ? styles.segActive : ""} onClick={() => changeScale(k)}>{v.label}</button>
              ))}
            </div>
            <div className={styles.scaleTable} style={{ marginTop: 10 }}>
              {grades.map(([g, p]) => <span key={g}>{g} = {p}</span>)}
            </div>
          </div>
        </div>

        {semesters.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><GraduationCap size={22} /></div>
            <h3>No semesters yet</h3>
            <p>Add a semester and its courses with credits and grades.</p>
            <Button onClick={addSemester} icon={<Plus size={14} />}>Add Semester</Button>
          </div>
        ) : (
          semesters.map((s, si) => (
            <div key={s.id} className={styles.panel}>
              <div className={styles.panelHead}>
                <input
                  className={[styles.input, styles.subjectName].join(" ")}
                  style={{ maxWidth: 260 }}
                  value={s.name}
                  onChange={(e) => patchSem(s.id, { name: e.target.value })}
                  aria-label="Semester name"
                />
                <div className={styles.sgpa}>SGPA <strong>{fmt(perSem[si].gpa)}</strong> Â· {perSem[si].credits} credits</div>
                <button className={[styles.iconBtn, styles.danger].join(" ")} onClick={() => removeSemester(s.id)} title="Delete semester">
                  <Trash2 size={14} />
                </button>
              </div>
              <div className={styles.panelBody}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Course</th>
                      <th style={{ width: 100 }}>Credits</th>
                      <th style={{ width: 120 }}>Grade</th>
                      <th style={{ width: 40 }} />
                    </tr>
                  </thead>
                  <tbody>
                    {s.courses.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <input className={styles.input} placeholder="e.g. Data Structures" value={c.name}
                            onChange={(e) => patchCourse(s.id, c.id, { name: e.target.value })} />
                        </td>
                        <td>
                          <input className={[styles.input, styles.num].join(" ")} type="number" min="0" step="0.5" value={c.credits}
                            onChange={(e) => patchCourse(s.id, c.id, { credits: e.target.value === "" ? "" : Math.max(0, Number(e.target.value)) })} />
                        </td>
                        <td>
                          <select className={styles.input} value={c.grade} onChange={(e) => patchCourse(s.id, c.id, { grade: e.target.value })}>
                            <option value="">Select</option>
                            {grades.map(([g]) => <option key={g} value={g}>{g}</option>)}
                          </select>
                        </td>
                        <td>
                          <button className={[styles.iconBtn, styles.danger].join(" ")} onClick={() => removeCourse(s.id, c.id)} title="Remove course">
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div>
                  <Button size="sm" variant="secondary" icon={<Plus size={14} />} onClick={() => addCourse(s.id)}>Add Course</Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Gpa;
