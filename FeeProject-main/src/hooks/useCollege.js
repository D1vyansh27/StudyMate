import { COLLEGES } from "../data/colleges";
import { getStorageData } from "../utils/localStorage";

function useCollege() {
  const saved = getStorageData("college", null);
  return COLLEGES.find((c) => c.id === saved?.id) || null;
}

export default useCollege;
