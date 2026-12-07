function Avatar({ user, size = 36 }) {
  const initials = (user?.name || "?").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const style = { width: size, height: size, fontSize: size * 0.4 };

  return user?.avatar ? (
    <img className="avatar" src={user.avatar} alt="" style={style} />
  ) : (
    <span className="avatar avatar-initials" style={style} aria-hidden="true">{initials}</span>
  );
}

export default Avatar;
