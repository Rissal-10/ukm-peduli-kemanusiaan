type LogoSize = 'header' | 'sm' | 'md' | 'lg';

const SIZE_CLASSES: Record<LogoSize, string> = {
  header: 'h-11 w-auto shrink-0 object-contain object-left sm:h-[52px] md:h-16 lg:h-[4.5rem]',
  sm: 'h-auto max-h-10 w-auto max-w-[min(100%,11rem)] object-contain object-left',
  md: 'h-auto max-h-14 w-auto max-w-[min(100%,13rem)] object-contain object-left sm:max-h-16 sm:max-w-[14rem]',
  lg: 'h-auto max-h-20 w-auto max-w-[min(100%,16rem)] object-contain object-left sm:max-h-24 sm:max-w-[18rem]',
};

export function UkmpkLogo({
  size = 'md',
  className = '',
  fetchPriority,
}: {
  size?: LogoSize;
  className?: string;
  fetchPriority?: 'high' | 'low' | 'auto';
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/logo-ukmpk.png"
      alt="UKM Peduli Kemanusiaan UNESA"
      className={`${SIZE_CLASSES[size]} ${className}`.trim()}
      decoding="async"
      fetchPriority={fetchPriority}
    />
  );
}
