const getStorageData = (key, fallbackValue) => {
  try {
    const savedData = localStorage.getItem(key);

    if (savedData === null) {
      return fallbackValue;
    }

    return JSON.parse(savedData);
  } catch (error) {
    console.error(`Could not read ${key} from localStorage:`, error);
    return fallbackValue;
  }
};

const setStorageData = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Could not save ${key} to localStorage:`, error);
  }
};

const removeStorageData = (key) => {
  localStorage.removeItem(key);
};

export { getStorageData, setStorageData, removeStorageData };