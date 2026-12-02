/**
 * The app was renamed (TaskHive → StudyDesk) and its browser storage keys changed.
 * Copy any data saved under the old keys so users stay logged in and keep their
 * attendance / GPA data. Runs once per browser; old keys are removed afterwards.
 */
const migrateStorage = () => {
  try {
    if (localStorage.getItem("sd_migrated")) return;
    const renames = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key === "persist:taskhive") renames.push([key, "persist:studydesk"]);
      else if (key?.startsWith("th_")) renames.push([key, "sd_" + key.slice(3)]);
    }
    renames.forEach(([from, to]) => {
      if (localStorage.getItem(to) === null) localStorage.setItem(to, localStorage.getItem(from));
      localStorage.removeItem(from);
    });
    localStorage.setItem("sd_migrated", "1");
  } catch {
    /* storage unavailable — nothing to migrate */
  }
};

export default migrateStorage;
