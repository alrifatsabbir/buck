export const goalCategories = [
  "Explore",
  "Create",
  "Connect",
  "Learn",
  "Everyday",
  "Health",
  "Career",
  "Family",
] as const;

export const goalTimeHorizons = [
  "this-year",
  "someday",
  "life",
  "milestone",
] as const;

export const timeHorizonLabels: Record<GoalTimeHorizon, string> = {
  "this-year": "This year",
  "someday":   "Someday",
  "life":      "Life goal",
  "milestone": "Milestone",
};

export type GoalCategory    = (typeof goalCategories)[number];
export type GoalTimeHorizon = (typeof goalTimeHorizons)[number];
export type GoalStatus      = "planned" | "in-progress" | "completed" | "dropped";
export type GoalPriority    = "high" | "medium" | "low";

export type ProgressNote = {
  id: string;
  text: string;
  createdAt: string;
};

export type GoalProgress = {
  target:  number;
  current: number;
  unit:    string;   /* "BDT", "km", "pages", "%" – freeform */
};

export type Goal = {
  id: string;
  title: string;
  category: GoalCategory;
  timeHorizon: GoalTimeHorizon;
  priority: GoalPriority;
  notes: string;
  progressNotes: ProgressNote[];
  targetDate: string;
  status: GoalStatus;
  pinned: boolean;
  createdAt: string;
  completedAt: string | null;
  emoji?: string;
  progress?: GoalProgress;   /* numeric progress – optional */
};

const DB_NAME    = "little-by-little";
const DB_VERSION = 3;
const STORE      = "goals";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("This browser does not support local database storage."));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (event) => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
      if (event.oldVersion < 2 && req.transaction) {
        const store = req.transaction.objectStore(STORE);
        const getAll = store.getAll();
        getAll.onsuccess = () => {
          for (const goal of getAll.result as Array<Record<string, unknown>>) {
            if (!("priority" in goal))      goal.priority      = "medium";
            if (!("progressNotes" in goal)) goal.progressNotes = [];
            if (!("pinned" in goal))        goal.pinned        = false;
            store.put(goal);
          }
        };
      }
      if (event.oldVersion < 3 && req.transaction) {
        const store = req.transaction.objectStore(STORE);
        const getAll = store.getAll();
        getAll.onsuccess = () => {
          for (const goal of getAll.result as Array<Record<string, unknown>>) {
            if (!("timeHorizon" in goal)) goal.timeHorizon = "someday";
            if (goal.status !== "planned" && goal.status !== "in-progress" &&
                goal.status !== "completed" && goal.status !== "dropped") {
              goal.status = "planned";
            }
            if (!("category" in goal) ||
                !goalCategories.includes(goal.category as GoalCategory)) {
              goal.category = "Explore";
            }
            store.put(goal);
          }
        };
      }
    };
    req.onsuccess  = () => resolve(req.result);
    req.onerror    = () => reject(req.error ?? new Error("Could not open local storage."));
    req.onblocked  = () => reject(new Error("Close other app tabs to finish updating local storage."));
  });
}

function idbResult<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror   = () => reject(req.error ?? new Error("Local storage request failed."));
  });
}

async function withStore<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDatabase();
  try {
    const tx = db.transaction(STORE, mode);
    const result = await idbResult(operation(tx.objectStore(STORE)));
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror    = () => reject(tx.error ?? new Error("Could not save your changes."));
      tx.onabort    = () => reject(tx.error ?? new Error("Your changes were not saved."));
    });
    return result;
  } finally {
    db.close();
  }
}

function normalize(
  raw: Partial<Goal> & Pick<Goal, "id" | "title" | "createdAt">,
): Goal {
  return {
    category:      "Explore",
    timeHorizon:   "someday",
    priority:      "medium",
    status:        "planned",
    progressNotes: [],
    pinned:        false,
    notes:         "",
    targetDate:    "",
    completedAt:   null,
    progress:      undefined,
    ...raw,
  } as Goal;
}

export async function getGoals(): Promise<Goal[]> {
  const raw = await withStore<Goal[]>("readonly", (s) => s.getAll());
  return raw
    .map(normalize)
    .sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      // life goals first, then milestone, then this-year, then someday
      const horizonOrder: Record<GoalTimeHorizon, number> = {
        "life": 0, "milestone": 1, "this-year": 2, "someday": 3,
      };
      const hDiff = horizonOrder[a.timeHorizon] - horizonOrder[b.timeHorizon];
      if (hDiff !== 0) return hDiff;
      return b.createdAt.localeCompare(a.createdAt);
    });
}

export function saveGoal(goal: Goal): Promise<IDBValidKey> {
  return withStore("readwrite", (s) => s.put(goal));
}

export function removeGoal(id: string): Promise<undefined> {
  return withStore("readwrite", (s) => s.delete(id));
}

export async function replaceGoals(goals: Goal[]): Promise<void> {
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx    = db.transaction(STORE, "readwrite");
      const store = tx.objectStore(STORE);
      store.clear();
      goals.forEach((g) => store.put(g));
      tx.oncomplete = () => resolve();
      tx.onerror    = () => reject(tx.error ?? new Error("Could not restore this backup."));
      tx.onabort    = () => reject(tx.error ?? new Error("The backup was not restored."));
    });
  } finally {
    db.close();
  }
}

function isGoal(v: unknown): v is Goal {
  if (!v || typeof v !== "object") return false;
  const g = v as Record<string, unknown>;
  return (
    typeof g.id       === "string" &&
    typeof g.title    === "string" &&
    g.title.trim().length > 0 &&
    g.title.length <= 120 &&
    typeof g.category === "string" &&
    goalCategories.includes(g.category as GoalCategory) &&
    typeof g.notes    === "string" &&
    typeof g.targetDate === "string" &&
    (g.targetDate === "" || !Number.isNaN(Date.parse(g.targetDate as string))) &&
    (g.status === "planned" || g.status === "in-progress" ||
     g.status === "completed" || g.status === "dropped") &&
    typeof g.createdAt === "string" &&
    !Number.isNaN(Date.parse(g.createdAt as string)) &&
    (g.completedAt === null ||
      (typeof g.completedAt === "string" && !Number.isNaN(Date.parse(g.completedAt))))
  );
}

export function parseBackup(value: unknown): Goal[] {
  if (!value || typeof value !== "object") throw new Error("Not a valid Buck backup.");
  const b = value as { format?: unknown; version?: unknown; goals?: unknown };
  if (
    (b.format !== "buck-backup" && b.format !== "little-by-little-backup") ||
    !Array.isArray(b.goals) ||
    !b.goals.every(isGoal)
  ) throw new Error("Unsupported or invalid backup format.");
  if (new Set(b.goals.map((g: Goal) => g.id)).size !== b.goals.length)
    throw new Error("Backup contains duplicate IDs.");
  return b.goals.map(normalize);
}

export function makeBackup(goals: Goal[]): string {
  return JSON.stringify(
    { format: "buck-backup", version: 3, exportedAt: new Date().toISOString(), goals },
    null, 2,
  );
}

export function getDueSoon(goals: Goal[], days = 14): Goal[] {
  const now = new Date(); now.setHours(0,0,0,0);
  const cut = new Date(now.getTime() + days * 86400000);
  return goals.filter((g) => {
    if (g.status === "completed" || g.status === "dropped" || !g.targetDate) return false;
    const d = new Date(g.targetDate + "T12:00:00");
    return d >= now && d <= cut;
  });
}

export function getOverdue(goals: Goal[]): Goal[] {
  const now = new Date(); now.setHours(0,0,0,0);
  return goals.filter((g) => {
    if (g.status === "completed" || g.status === "dropped" || !g.targetDate) return false;
    const d = new Date(g.targetDate + "T12:00:00");
    return d < now;
  });
}

export function getByHorizon(goals: Goal[]): Record<GoalTimeHorizon, Goal[]> {
  const result: Record<GoalTimeHorizon, Goal[]> = {
    "life": [], "milestone": [], "this-year": [], "someday": [],
  };
  for (const g of goals) result[g.timeHorizon].push(g);
  return result;
}
