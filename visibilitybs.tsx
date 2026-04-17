interface Props {
  blur: number;
}

export default function VisibilityBg({ blur }: Props) {
  const opacity = Math.min(0.9, 0.3 + (blur / 24) * 0.6);
  const grayScale = Math.min(100, (blur / 24) * 100);

  return (
    <>
      <img
        src="https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=800"
        alt="nature"
        className="absolute inset-0 w-full h-full object-cover transition-all duration-700"
        style={{
          filter: `blur(${blur}px) grayscale(${grayScale}%)`,
          transform: 'scale(1.1)',
        }}
      />
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{
          background: `linear-gradient(to bottom, rgba(2,12,30,${opacity * 0.6}) 0%, rgba(2,12,30,${opacity}) 100%)`,
        }}
      />
    </>
  );
}
