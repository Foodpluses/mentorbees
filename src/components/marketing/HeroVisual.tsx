import Image from "next/image";

export function HeroVisual() {
  return (
    <div className="absolute inset-0">
      <Image
        src="/brand/photos/hero.jpg"
        alt="Mentor and mentee collaborating in a bright workspace"
        fill
        priority
        className="object-cover object-center"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-white via-white/88 to-white/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-white/70 via-transparent to-white/20" />
    </div>
  );
}
