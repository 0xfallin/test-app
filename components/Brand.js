export default function Brand({ as: Comp = 'span', className = '', light = false, ...props }) {
  const cls = `brand botbrand inline-flex items-center gap-[10px] font-[750] text-[20px] tracking-[-.02em] text-[var(--fg)] ${className}`.trim();
  return (
    <Comp className={cls} aria-label="EmotradeX" {...props}>
      <img className="exmark botmark block object-contain select-none" src="/brand/emotradex-mark-256.webp?v=3" width="36" height="36" alt="" aria-hidden="true" decoding="async" draggable="false" />
      <span className="exword relative block flex-none h-[19px] w-[107px]" style={{ height: 19, width: 107 }} aria-hidden="true">
        <img className="exw-l block h-full w-full object-contain dark:hidden" src={light ? '/brand/emotradex-word-dark.webp?v=3' : '/brand/emotradex-word.webp?v=3'} width="107" height="19" alt="" decoding="async" draggable="false" />
        <img className="exw-d hidden h-full w-full object-contain dark:block" src="/brand/emotradex-word-dark.webp?v=3" width="107" height="19" alt="" decoding="async" draggable="false" />
      </span>
    </Comp>
  );
}
