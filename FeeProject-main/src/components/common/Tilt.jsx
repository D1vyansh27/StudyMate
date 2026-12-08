function Tilt({ children, className = "", style, onClick, as: Tag = "div" }) {
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.transform = `perspective(800px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) scale(1.03)`;
  };
  const leave = (e) => { e.currentTarget.style.transform = ""; };

  return (
    <Tag className={`tilt-card ${className}`} style={style} onClick={onClick} onMouseMove={move} onMouseLeave={leave}>
      {children}
    </Tag>
  );
}

export default Tilt;
