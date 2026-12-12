const ROLES = [
  { id: "student", label: "Student" },
  { id: "teacher", label: "Teacher" },
  { id: "admin", label: "Admin" },
];

// Three-way switch built from real radio buttons, so arrow keys and screen readers work.
function RoleSwitch({ value, onChange, legend = "I am a", name = "role" }) {
  return (
    <fieldset className="role-switch">
      <legend>{legend}</legend>
      <div className="role-switch-track" style={{ "--i": Math.max(0, ROLES.findIndex((r) => r.id === value)) }}>
        <span className="role-switch-thumb" aria-hidden="true" />
        {ROLES.map((r) => (
          <label key={r.id} className={value === r.id ? "role-option role-option-on" : "role-option"}>
            <input type="radio" name={name} value={r.id} checked={value === r.id} onChange={() => onChange(r.id)} />
            {r.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default RoleSwitch;
