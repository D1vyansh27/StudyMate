import { useEffect, useState } from "react";
import { getStorageData, onStorageChange, setStorageData } from "../utils/localStorage";
import { onSynced } from "../services/sync";

function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    return getStorageData(key, initialValue);
  });

  useEffect(() => {
    setStorageData(key, value);
  }, [key, value]);

  // Another tab (or another part of this page) changed the same data: show the new version.
  useEffect(() => onStorageChange((changed) => {
    if (changed === key) setValue(getStorageData(key, initialValue));
  }), [key]); // eslint-disable-line react-hooks/exhaustive-deps

  // After new data arrives from the server, show it.
  useEffect(() => onSynced(() => setValue(getStorageData(key, initialValue))), [key]); // eslint-disable-line react-hooks/exhaustive-deps

  return [value, setValue];
}

export default useLocalStorage;