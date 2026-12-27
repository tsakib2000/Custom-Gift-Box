export default function StepHeader({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-12 text-center">
      <h1 className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-wide text-[#2c2420]">
        {title}
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-base sm:text-lg leading-relaxed text-[#8a7560]">
        {children}
      </p>
    </div>
  );
}
