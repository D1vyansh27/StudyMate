import { useEffect, useState } from "react";
import { getStorageData, setStorageData } from "../utils/localStorage";

function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    return getStorageData(key, initialValue);
  });

  useEffect(() => {
    setStorageData(key, value);
  }, [key, value]);

  return [value, setValue];
}

export default useLocalStorage;