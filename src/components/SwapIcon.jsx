// Two stacked copies of an icon: on hover the first leaves and the second takes its place.
export default function SwapIcon({ icon: Icon, size = 17, strokeWidth = 3, axis = "diagonal" }) {
  return (
    <span className={`swap-icon swap-icon--${axis}`} style={{ width: size, height: size }} aria-hidden="true">
      <Icon size={size} strokeWidth={strokeWidth} />
      <Icon size={size} strokeWidth={strokeWidth} />
    </span>
  );
}
