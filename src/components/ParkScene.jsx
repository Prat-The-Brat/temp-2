import './ParkScene.css';

export default function ParkScene() {
  const fireflies = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    left: `${8 + Math.random() * 84}%`,
    top: `${10 + Math.random() * 65}%`,
    size: 3 + Math.random() * 5,
    delay: Math.random() * 6,
    duration: 3 + Math.random() * 4,
  }));

  return (
    <div className="park-scene">
      <img src="/bg.png" alt="" className="park-bg" />
      <div className="park-overlay" />
      {fireflies.map(f => (
        <div
          key={f.id}
          className="firefly"
          style={{
            left: f.left,
            top: f.top,
            width: f.size,
            height: f.size,
            animationDelay: `${f.delay}s`,
            animationDuration: `${f.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
