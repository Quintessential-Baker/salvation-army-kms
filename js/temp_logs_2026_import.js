// js/temp_logs_2026_import.js — 2026 Kitchen Cooler & Kitchen Freezer Temperature Logs (°F)
import { TEMP_CHECKS } from './utils.js?v=1796147675579';

export const TEMP_LOGS_2026 = [
  {
    "date": "2026-06-08",
    "cooler": 37.4,
    "freezer": 24.8,
    "note": "Converted from 3°C / -4°C"
  },
  {
    "date": "2026-06-09",
    "cooler": 37.4,
    "freezer": 26.6,
    "note": "Converted from 3°C / -3°C"
  },
  {
    "date": "2026-06-10",
    "cooler": 37.8,
    "freezer": 28.4,
    "note": "Converted from 3.2°C / -2°C"
  },
  {
    "date": "2026-06-11",
    "cooler": 37.2,
    "freezer": 26.6,
    "note": "Converted from 2.9°C / -3°C"
  },
  {
    "date": "2026-06-23",
    "cooler": 39,
    "freezer": 5,
    "note": ""
  },
  {
    "date": "2026-07-17",
    "cooler": 40,
    "freezer": 0,
    "note": ""
  },
  {
    "date": "2026-07-20",
    "cooler": 40,
    "freezer": 1,
    "note": ""
  },
  {
    "date": "2026-10-10",
    "cooler": 39,
    "freezer": 1,
    "note": ""
  },
  {
    "date": "2026-10-14",
    "cooler": 35,
    "freezer": 0,
    "note": ""
  },
  {
    "date": "2026-10-15",
    "cooler": 34,
    "freezer": 1,
    "note": ""
  },
  {
    "date": "2026-10-17",
    "cooler": 33,
    "freezer": 2,
    "note": ""
  },
  {
    "date": "2026-10-19",
    "cooler": 34,
    "freezer": 0,
    "note": ""
  },
  {
    "date": "2026-10-20",
    "cooler": 34,
    "freezer": 1,
    "note": ""
  },
  {
    "date": "2026-10-21",
    "cooler": 34,
    "freezer": 4,
    "note": ""
  },
  {
    "date": "2026-10-23",
    "cooler": 34,
    "freezer": 3,
    "note": ""
  },
  {
    "date": "2026-10-26",
    "cooler": 34,
    "freezer": 4,
    "note": ""
  },
  {
    "date": "2026-10-27",
    "cooler": 34,
    "freezer": 2,
    "note": ""
  },
  {
    "date": "2026-10-28",
    "cooler": 34,
    "freezer": 1,
    "note": ""
  },
  {
    "date": "2026-10-30",
    "cooler": 34,
    "freezer": 2,
    "note": ""
  },
  {
    "date": "2026-11-03",
    "cooler": 34,
    "freezer": 0,
    "note": ""
  },
  {
    "date": "2026-11-04",
    "cooler": 34,
    "freezer": 0,
    "note": ""
  },
  {
    "date": "2026-11-05",
    "cooler": 34,
    "freezer": 1,
    "note": ""
  },
  {
    "date": "2026-11-07",
    "cooler": 36,
    "freezer": 2,
    "note": ""
  },
  {
    "date": "2026-11-10",
    "cooler": 31,
    "freezer": 3,
    "note": ""
  },
  {
    "date": "2026-11-11",
    "cooler": 34,
    "freezer": 0,
    "note": ""
  },
  {
    "date": "2026-11-14",
    "cooler": 34,
    "freezer": 1,
    "note": ""
  },
  {
    "date": "2026-11-17",
    "cooler": 34,
    "freezer": 1,
    "note": ""
  },
  {
    "date": "2026-11-18",
    "cooler": 40,
    "freezer": 0,
    "note": ""
  },
  {
    "date": "2026-11-19",
    "cooler": 34,
    "freezer": -1,
    "note": ""
  },
  {
    "date": "2026-11-20",
    "cooler": 35,
    "freezer": 0,
    "note": ""
  },
  {
    "date": "2026-11-23",
    "cooler": 34,
    "freezer": -1,
    "note": ""
  },
  {
    "date": "2026-11-24",
    "cooler": 34,
    "freezer": -1,
    "note": ""
  },
  {
    "date": "2026-11-25",
    "cooler": 34,
    "freezer": -1,
    "note": ""
  }
];

export function getKitchenTempIndices() {
  const lbl = (t) => typeof t === 'string' ? t : String(t.name || t.label || t.title || t.unit || '');
  const coolerIdx = TEMP_CHECKS.findIndex(t => /kitchen\s*cooler/i.test(lbl(t)));
  const freezerIdx = TEMP_CHECKS.findIndex(t => /kitchen\s*freezer/i.test(lbl(t)));
  return { coolerIdx, freezerIdx };
}

export function merge2026TempLogs(state) {
  if (!state) return false;
  state.safetyLogs = state.safetyLogs && typeof state.safetyLogs === 'object' ? state.safetyLogs : {};
  const { coolerIdx, freezerIdx } = getKitchenTempIndices();
  if (coolerIdx < 0 || freezerIdx < 0) return false;

  let changed = false;
  TEMP_LOGS_2026.forEach(entry => {
    const existing = state.safetyLogs[entry.date] || { log_date: entry.date, temps: {}, cleaning: {} };
    const temps = { ...(existing.temps || {}) };
    let rowChanged = false;

    if (temps[coolerIdx] === undefined || temps[coolerIdx] === null || temps[coolerIdx] === '') {
      temps[coolerIdx] = entry.cooler;
      rowChanged = true;
    }
    if (temps[freezerIdx] === undefined || temps[freezerIdx] === null || temps[freezerIdx] === '') {
      temps[freezerIdx] = entry.freezer;
      rowChanged = true;
    }

    if (rowChanged) {
      state.safetyLogs[entry.date] = {
        ...existing,
        log_date: entry.date,
        temps,
        cleaning: existing.cleaning || {}
      };
      changed = true;
    }
  });
  return changed;
}
