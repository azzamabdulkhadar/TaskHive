import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import dayjs from "dayjs";
import {
  Plus, Printer, List, CalendarDays, Clock, MapPin, Hash, Edit3, Trash2, ChevronLeft, ChevronRight, ClipboardList,
} from "lucide-react";
import Topbar from "../../components/layout/Topbar";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Textarea from "../../components/ui/Textarea";
import Modal from "../../components/ui/Modal";
import Badge from "../../components/ui/Badge";
import { getExams, createExam, updateExam, deleteExam } from "../../services/api/campusService";
import styles from "./Campus.module.css";

const TYPES = {
  midterm:   "Midterm",
  final:     "Final",
  internal:  "Internal",
  practical: "Practical",
  quiz:      "Quiz",
  other:     "Other",
};

const EMPTY = { subject: "", code: "", type: "final", date: "", time: "10:00", durationMin: 180, room: "", notes: "" };

const fmtDuration = (m) => {
  if (!m) return "";
  const h = Math.floor(m / 60), r = m % 60;
  return h ? (r ? `${h}h ${r}m` : `${h}h`) : `${r} min`;
};

const countdownText = (target, now) => {
  const ms = target.diff(now);
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  if (d > 0) return { big: `${d}d ${h}h`, small: "to go" };
  if (h > 0) return { big: `${h}h ${m}m`, small: "to go" };
  return { big: `${Math.max(m, 0)}m`, small: "starting soon" };
};

const Exams = () => {
  const [exams, setExams]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView]       = useState("list");
  const [month, setMonth]     = useState(dayjs().startOf("month"));
  const [showPast, setShowPast] = useState(false);
  const [now, setNow]         = useState(dayjs());

  const [modal, setModal]   = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm]     = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getExams();
      setExams(res.data?.data?.exams ?? []);
    } catch {
      toast.error("Failed to load exams");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const t = setInterval(() => setNow(dayjs()), 60000);
    return () => clearInterval(t);
  }, []);

  const endOf = (e) => dayjs(e.startAt).add(e.durationMin || 0, "minute");
  const upcoming = useMemo(() => exams.filter((e) => endOf(e).isAfter(now)), [exams, now]);
  const past     = useMemo(() => exams.filter((e) => !endOf(e).isAfter(now)).reverse(), [exams, now]);
  const next     = upcoming[0];

  const groupByDay = (list) => {
    const groups = [];
    list.forEach((e) => {
      const key = dayjs(e.startAt).format("YYYY-MM-DD");
      const last = groups[groups.length - 1];
      if (last && last.key === key) last.items.push(e);
      else groups.push({ key, items: [e] });
    });
    return groups;
  };

  const openCreate = (date) => {
    setEditing(null);
    setForm({ ...EMPTY, date: (date || dayjs().add(1, "day")).format("YYYY-MM-DD") });
    setErrors({});
    setModal(true);
  };
  const openEdit = (e) => {
    setEditing(e);
    const d = dayjs(e.startAt);
    setForm({
      subject: e.subject, code: e.code || "", type: e.type || "final", date: d.format("YYYY-MM-DD"), time: d.format("HH:mm"),
      durationMin: e.durationMin ?? 180, room: e.room || "", notes: e.notes || "",
    });
    setErrors({});
    setModal(true);
  };

  const handleSave = async (ev) => {
    ev?.preventDefault();
    const errs = {};
    if (!form.subject.trim()) errs.subject = "Subject is required";
    if (!form.date) errs.date = "Date is required";
    if (!form.time) errs.time = "Time is required";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const payload = {
        subject: form.subject.trim(), code: form.code.trim(), type: form.type, room: form.room.trim(), notes: form.notes,
        durationMin: Number(form.durationMin) || 0,
        startAt: dayjs(`${form.date}T${form.time}`).toISOString(),
      };
      if (editing) {
        const res = await updateExam(editing._id, payload);
        setExams((xs) => xs.map((x) => (x._id === editing._id ? res.data.data.exam : x)).sort((a, b) => new Date(a.startAt) - new Date(b.startAt)));
        toast.success("Exam updated");
      } else {
        const res = await createExam(payload);
        setExams((xs) => [...xs, res.data.data.exam].sort((a, b) => new Date(a.startAt) - new Date(b.startAt)));
        toast.success("Exam added");
      }
      setModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (e) => {
    if (!window.confirm(`Delete the ${e.subject} exam?`)) return;
    try {
      await deleteExam(e._id);
      setExams((xs) => xs.filter((x) => x._id !== e._id));
      toast.success("Exam deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  const ExamRow = ({ e }) => {
    const d = dayjs(e.startAt);
    const done = !endOf(e).isAfter(now);
    return (
      <div className={[styles.examRow, done ? styles.past : ""].join(" ")}>
        <div className={styles.examDate}><b>{d.format("DD")}</b><span>{d.format("MMM")}</span></div>
        <div className={styles.examInfo}>
          <div className={styles.examTitle}>{e.subject}</div>
          <div className={styles.examMeta}>
            <span><Clock size={11} /> {d.format("ddd, h:mm A")}{e.durationMin ? ` · ${fmtDuration(e.durationMin)}` : ""}</span>
            {e.code && <span><Hash size={11} /> {e.code}</span>}
            {e.room && <span><MapPin size={11} /> {e.room}</span>}
          </div>
          {e.notes && <div className={styles.examMeta} style={{ marginTop: 4 }}>{e.notes}</div>}
        </div>
        <Badge bg="var(--color-primary-light)" color="var(--color-text-secondary)">{TYPES[e.type] || "Exam"}</Badge>
        <div className={styles.noPrint} style={{ display: "flex" }}>
          <button className={styles.iconBtn} onClick={() => openEdit(e)} title="Edit"><Edit3 size={14} /></button>
          <button className={[styles.iconBtn, styles.danger].join(" ")} onClick={() => handleDelete(e)} title="Delete"><Trash2 size={14} /></button>
        </div>
      </div>
    );
  };

  // Month grid, Monday-first
  const calendarDays = useMemo(() => {
    const start = month.startOf("month");
    const offset = (start.day() + 6) % 7;
    const first = start.subtract(offset, "day");
    return Array.from({ length: 42 }, (_, i) => first.add(i, "day"));
  }, [month]);
  const examsOn = (day) => exams.filter((e) => dayjs(e.startAt).isSame(day, "day"));

  const listToShow = showPast ? [...upcoming, ...past] : upcoming;

  return (
    <div className={styles.page}>
      <Topbar
        title="Exam Timetable"
        actions={<Button size="sm" icon={<Plus size={14} />} onClick={() => openCreate()}>Add Exam</Button>}
      />
      <div className={styles.content}>
        {next && (
          <div className={[styles.countdown, styles.noPrint].join(" ")}>
            <ClipboardList size={26} />
            <div>
              <h3>Next: {next.subject}</h3>
              <p>{dayjs(next.startAt).format("dddd, MMM D · h:mm A")}{next.room ? ` · ${next.room}` : ""}</p>
            </div>
            <div className={styles.countdownTime}>
              {dayjs(next.startAt).isAfter(now) ? (
                <>{countdownText(dayjs(next.startAt), now).big}<small>{countdownText(dayjs(next.startAt), now).small}</small></>
              ) : (
                <>Now<small>in progress</small></>
              )}
            </div>
          </div>
        )}

        <div className={[styles.toolbar, styles.noPrint].join(" ")}>
          <div className={styles.segmented}>
            <button className={view === "list" ? styles.segActive : ""} onClick={() => setView("list")}><List size={14} style={{ verticalAlign: -2 }} /> List</button>
            <button className={view === "calendar" ? styles.segActive : ""} onClick={() => setView("calendar")}><CalendarDays size={14} style={{ verticalAlign: -2 }} /> Calendar</button>
          </div>
          {view === "list" && past.length > 0 && (
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)", cursor: "pointer" }}>
              <input type="checkbox" checked={showPast} onChange={(e) => setShowPast(e.target.checked)} /> Show finished ({past.length})
            </label>
          )}
          <div className={styles.spacer} />
          <Button size="sm" variant="secondary" icon={<Printer size={14} />} onClick={() => window.print()} disabled={!exams.length}>Print / PDF</Button>
        </div>

        {loading ? (
          [1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 64 }} />)
        ) : exams.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><ClipboardList size={22} /></div>
            <h3>No exams yet</h3>
            <p>Add your exams to build a timetable, see a countdown to the next one, and print it.</p>
            <Button onClick={() => openCreate()} icon={<Plus size={14} />}>Add Exam</Button>
          </div>
        ) : view === "list" ? (
          <div className={styles.panel} style={{ overflow: "hidden" }}>
            {listToShow.length === 0 ? (
              <div className="empty-state" style={{ padding: "var(--space-8)" }}><p>All exams are finished. Tick "Show finished" to see them.</p></div>
            ) : (
              groupByDay(listToShow).map((g) => (
                <div key={g.key}>
                  <div className={styles.dayLabel}>{dayjs(g.key).format("dddd, MMMM D, YYYY")}</div>
                  {g.items.map((e) => <ExamRow key={e._id} e={e} />)}
                </div>
              ))
            )}
          </div>
        ) : (
          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <button className={styles.iconBtn} onClick={() => setMonth((m) => m.subtract(1, "month"))} title="Previous month"><ChevronLeft size={16} /></button>
              <h3 className={styles.panelTitle}>{month.format("MMMM YYYY")}</h3>
              <button className={styles.iconBtn} onClick={() => setMonth((m) => m.add(1, "month"))} title="Next month"><ChevronRight size={16} /></button>
              <div className={styles.spacer} />
              <Button size="sm" variant="secondary" onClick={() => setMonth(dayjs().startOf("month"))}>Today</Button>
            </div>
            <div className={styles.calGrid}>
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div key={d} className={styles.calDow}>{d}</div>)}
              {calendarDays.map((day) => (
                <div
                  key={day.format("YYYY-MM-DD")}
                  className={[styles.calCell, day.month() !== month.month() ? styles.calOut : ""].join(" ")}
                  onDoubleClick={() => openCreate(day)}
                  title="Double-click to add an exam"
                >
                  <span className={[styles.calNum, day.isSame(now, "day") ? styles.calToday : ""].join(" ")}>{day.date()}</span>
                  {examsOn(day).map((e) => (
                    <button key={e._id} className={styles.calChip} onClick={() => openEdit(e)} title={`${e.subject} · ${dayjs(e.startAt).format("h:mm A")}`}>
                      {dayjs(e.startAt).format("h:mm")} {e.subject}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title={editing ? "Edit exam" : "Add exam"}
        width={540}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal(false)}>Cancel</Button>
            <Button loading={saving} onClick={handleSave}>{editing ? "Save Changes" : "Add Exam"}</Button>
          </>
        }
      >
        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "var(--space-3)" }}>
            <Input label="Subject *" placeholder="e.g. Operating Systems" value={form.subject} error={errors.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} />
            <Input label="Course code" placeholder="CS301" value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "var(--space-3)" }}>
            <Input label="Date *" type="date" value={form.date} error={errors.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
            <Input label="Start time *" type="time" value={form.time} error={errors.time}
              onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))} />
            <Input label="Duration (min)" type="number" min="0" value={form.durationMin}
              onChange={(e) => setForm((f) => ({ ...f, durationMin: e.target.value }))} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
            <Select label="Type" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
              {Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
            <Input label="Room / Hall" placeholder="Block B, Room 204" value={form.room}
              onChange={(e) => setForm((f) => ({ ...f, room: e.target.value }))} />
          </div>
          <Textarea label="Notes" placeholder="Syllabus, items to bring…" rows={3} maxLength={300} value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
        </form>
      </Modal>
    </div>
  );
};

export default Exams;
