import { useFocusEffect } from "expo-router";
import { type SQLiteDatabase, useSQLiteContext } from "expo-sqlite";
import { useCallback, useRef, useState } from "react";
import { imports } from "@/db/copy";
import { savesSettled } from "@/db/repo";

export function useFocusData<T>(load: (db: SQLiteDatabase) => Promise<T>): [T | undefined, () => void] {
  const db = useSQLiteContext();
  const [data, setData] = useState<T>();
  const loadRef = useRef(load);
  loadRef.current = load;

  const reload = useCallback(() => {
    let active = true;
    savesSettled()
      .then(() => loadRef.current(db))
      .then((value) => {
        if (active) setData(value);
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      const ignoreResult = reload();
      const unsubscribe = imports.subscribe(reload);
      return () => {
        ignoreResult();
        unsubscribe();
      };
    }, [reload]),
  );
  return [data, reload];
}
