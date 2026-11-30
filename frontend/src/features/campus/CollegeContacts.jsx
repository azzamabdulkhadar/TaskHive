import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Search, Phone, Mail, MapPin, Star, Edit3, Trash2, Copy, Contact } from "lucide-react";
import Topbar from "../../components/layout/Topbar";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Textarea from "../../components/ui/Textarea";
import Modal from "../../components/ui/Modal";
import Badge from "../../components/ui/Badge";
import { getInitials } from "../../utils";
import {
  getCollegeContacts, createCollegeContact, updateCollegeContact, deleteCollegeContact,
} from "../../services/api/campusService";
import styles from "./Campus.module.css";

const CATEGORIES = {
  faculty:   "Faculty",
  hod:       "HOD",
  office:    "Office",
  admin:     "Administration",
  library:   "Library",
  hostel:    "Hostel",
  transport: "Transport",
  emergency: "Emergency",
  other:     "Other",
};

const EMPTY = { name: "", role: "", category: "faculty", phone: "", email: "", location: "", notes: "", isFavorite: false };

const CollegeContacts = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [category, setCategory] = useState("");

  const [modal, setModal]     = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm]       = useState(EMPTY);
  const [errors, setErrors]   = useState({});
  const [saving, setSaving]   = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getCollegeContacts();
      setContacts(res.data?.data?.contacts ?? []);
    } catch {
      toast.error("Failed to load contacts");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const counts = useMemo(() => {
    const c = {};
    contacts.forEach((x) => { c[x.category] = (c[x.category] || 0) + 1; });
    return c;
  }, [contacts]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contacts
      .filter((c) => !category || (category === "favorites" ? c.isFavorite : c.category === category))
      .filter((c) => !q || [c.name, c.role, c.phone, c.email, c.location].some((v) => v?.toLowerCase().includes(q)))
      .sort((a, b) => (b.isFavorite - a.isFavorite) || a.name.localeCompare(b.name));
  }, [contacts, search, category]);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setErrors({}); setModal(true); };
  const openEdit = (c) => {
    setEditing(c);
    setForm({
      name: c.name, role: c.role || "", category: c.category || "other", phone: c.phone || "", email: c.email || "",
      location: c.location || "", notes: c.notes || "", isFavorite: !!c.isFavorite,
    });
    setErrors({});
    setModal(true);
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email.trim())) errs.email = "Enter a valid email";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const payload = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v]));
      if (editing) {
        const res = await updateCollegeContact(editing._id, payload);
        setContacts((xs) => xs.map((x) => (x._id === editing._id ? res.data.data.contact : x)));
        toast.success("Contact updated");
      } else {
        const res = await createCollegeContact(payload);
        setContacts((xs) => [...xs, res.data.data.contact]);
        toast.success("Contact added");
      }
      setModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const toggleFavorite = async (c) => {
    setContacts((xs) => xs.map((x) => (x._id === c._id ? { ...x, isFavorite: !x.isFavorite } : x)));
    try {
      await updateCollegeContact(c._id, { isFavorite: !c.isFavorite });
    } catch {
      toast.error("Update failed");
      load();
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete ${c.name}?`)) return;
    try {
      await deleteCollegeContact(c._id);
      setContacts((xs) => xs.filter((x) => x._id !== c._id));
      toast.success("Contact deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied");
    } catch {
      toast.error("Couldn't copy");
    }
  };

  const favCount = contacts.filter((c) => c.isFavorite).length;

  return (
    <div className={styles.page}>
      <Topbar
        title="College Contacts"
        actions={<Button size="sm" icon={<Plus size={14} />} onClick={openCreate}>Add Contact</Button>}
      />
      <div className={styles.content}>
        <div className={styles.toolbar}>
          <div style={{ flex: 1, maxWidth: 320 }}>
            <Input placeholder="Search name, role, phone…" icon={<Search size={15} />} value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
        <div className={styles.chips}>
          <button className={[styles.chip, category === "" ? styles.chipActive : ""].join(" ")} onClick={() => setCategory("")}>All ({contacts.length})</button>
          {favCount > 0 && (
            <button className={[styles.chip, category === "favorites" ? styles.chipActive : ""].join(" ")} onClick={() => setCategory("favorites")}>
              <Star size={12} style={{ verticalAlign: -1 }} /> Favourites ({favCount})
            </button>
          )}
          {Object.entries(CATEGORIES).filter(([k]) => counts[k]).map(([k, v]) => (
            <button key={k} className={[styles.chip, category === k ? styles.chipActive : ""].join(" ")} onClick={() => setCategory(category === k ? "" : k)}>
              {v} ({counts[k]})
            </button>
          ))}
        </div>

        {loading ? (
          <div className={styles.contactGrid}>{[1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 160 }} />)}</div>
        ) : visible.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Contact size={22} /></div>
            <h3>{contacts.length === 0 ? "No contacts yet" : "No contacts match"}</h3>
            <p>{contacts.length === 0 ? "Save faculty, office, hostel and emergency numbers so they're one tap away." : "Try a different search or category."}</p>
            {contacts.length === 0 && <Button onClick={openCreate} icon={<Plus size={14} />}>Add Contact</Button>}
          </div>
        ) : (
          <div className={styles.contactGrid}>
            {visible.map((c) => (
              <div key={c._id} className={[styles.panel, styles.contactCard].join(" ")}>
                <div className={styles.contactHead}>
                  <div className={styles.contactAvatar}>{getInitials(c.name)}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className={styles.contactName}>{c.name}</div>
                    {c.role && <div className={styles.contactRole}>{c.role}</div>}
                    <div style={{ marginTop: 4 }}>
                      <Badge
                        bg={c.category === "emergency" ? "var(--color-danger-light)" : "var(--color-bg-secondary)"}
                        color={c.category === "emergency" ? "var(--color-danger)" : "var(--color-text-secondary)"}
                      >
                        {CATEGORIES[c.category] || "Other"}
                      </Badge>
                    </div>
                  </div>
                  <button className={[styles.iconBtn, c.isFavorite ? styles.fav : ""].join(" ")} onClick={() => toggleFavorite(c)} title={c.isFavorite ? "Remove from favourites" : "Add to favourites"}>
                    <Star size={15} fill={c.isFavorite ? "currentColor" : "none"} />
                  </button>
                </div>

                <div className={styles.contactLines}>
                  {c.phone && (
                    <span>
                      <Phone size={13} /> {c.phone}
                      <button className={styles.iconBtn} style={{ width: 22, height: 22 }} onClick={() => copy(c.phone)} title="Copy number"><Copy size={11} /></button>
                    </span>
                  )}
                  {c.email && <span title={c.email}><Mail size={13} /> {c.email}</span>}
                  {c.location && <span><MapPin size={13} /> {c.location}</span>}
                  {c.notes && <span style={{ whiteSpace: "normal", color: "var(--color-text-muted)", fontSize: "var(--font-size-xs)" }}>{c.notes}</span>}
                </div>

                <div className={styles.contactActions}>
                  {c.phone && (
                    <a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>
                      <Button size="sm" fullWidth icon={<Phone size={13} />}>Call</Button>
                    </a>
                  )}
                  {c.email && (
                    <a href={`mailto:${c.email}`}>
                      <Button size="sm" variant="secondary" fullWidth icon={<Mail size={13} />}>Email</Button>
                    </a>
                  )}
                  <button className={styles.iconBtn} onClick={() => openEdit(c)} title="Edit"><Edit3 size={14} /></button>
                  <button className={[styles.iconBtn, styles.danger].join(" ")} onClick={() => handleDelete(c)} title="Delete"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title={editing ? "Edit contact" : "Add contact"}
        width={540}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal(false)}>Cancel</Button>
            <Button loading={saving} onClick={handleSave}>{editing ? "Save Changes" : "Add Contact"}</Button>
          </>
        }
      >
        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
            <Input label="Name *" placeholder="Dr. Priya Rao / Exam Cell" value={form.name} error={errors.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            <Input label="Role / Department" placeholder="Professor, CSE" value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
            <Input label="Phone" type="tel" placeholder="+91 98765 43210" icon={<Phone size={14} />} value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
            <Input label="Email" type="email" placeholder="name@college.edu" icon={<Mail size={14} />} value={form.email} error={errors.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
            <Select label="Category" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
              {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
            <Input label="Office / Location" placeholder="Admin Block, Room 12" icon={<MapPin size={14} />} value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} />
          </div>
          <Textarea label="Notes" placeholder="Office hours, extension…" rows={2} maxLength={300} value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)", cursor: "pointer" }}>
            <input type="checkbox" checked={form.isFavorite} onChange={(e) => setForm((f) => ({ ...f, isFavorite: e.target.checked }))} />
            Pin to favourites
          </label>
        </form>
      </Modal>
    </div>
  );
};

export default CollegeContacts;
