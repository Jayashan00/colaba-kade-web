// The shop's own logo, exactly as it is stored in the shop's POS (public/brand/logo.png).
// Replace that file with a higher-resolution copy when the shop supplies one.
export function Mark({ className = 'h-12 w-auto', invert = false }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={invert ? '/brand/logo-white.png' : '/brand/logo.png'} alt="Kolamba Kade" width="672" height="504" className={className} style={{ mixBlendMode: invert ? 'screen' : 'multiply' }} />;
}
export default function Logo({ invert = false, compact = false }) {
  return (
    <span className="inline-flex items-center gap-3">
      <Mark invert={invert} className={compact ? 'h-[46px] w-auto' : 'h-14 w-auto'} />
      <span className="hidden leading-none min-[420px]:block">
        <span className="block text-[18px] font-semibold tracking-tight">Kolamba Kade</span>
        <span className="mt-1 block text-[11px] text-mute">Clothing for the family</span>
      </span>
    </span>
  );
}
