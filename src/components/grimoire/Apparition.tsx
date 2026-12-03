import wraith from "@/assets/wraith.webp.asset.json";

export function Apparition({ show }: { show: boolean }) {
  if (!show) return null;

  return (
    <div className="apparition" aria-hidden="true">
      <div className="apparition-mist" />
      <img className="apparition-wraith" src={wraith.url} alt="" />
      <span className="apparition-caption">The veil tears…</span>
    </div>
  );
}
