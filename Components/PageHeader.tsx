export default function PageHeader({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-12">
      <h1 className="text-4xl text-[#2c2420] lg:text-5xl">{title}</h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-[#6b5847]">{children}</p>
    </div>
  );
}
