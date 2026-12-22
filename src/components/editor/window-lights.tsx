const LIGHTS = ["bg-[#ff5f57]", "bg-[#febc2e]", "bg-[#28c840]"];

export const WindowLights = () => (
  <div aria-hidden="true" className="absolute left-3.5 flex gap-2">
    {LIGHTS.map((color) => (
      <span key={color} className={`size-3 rounded-full ${color}`} />
    ))}
  </div>
);
