import useLocalStorage from "./useLocalStorage";

function useTeacherMaterials() {
  const [teacherMaterials, setTeacherMaterials] = useLocalStorage(
    "teacherMaterials",
    []
  );

  const addTeacherMaterial = (materialData) => {
    const newMaterial = {
      id: Date.now().toString(),
      ...materialData,
      createdAt: new Date().toISOString(),
    };

    setTeacherMaterials([...teacherMaterials, newMaterial]);
  };

  return {
    teacherMaterials,
    addTeacherMaterial,
  };
}

export default useTeacherMaterials;