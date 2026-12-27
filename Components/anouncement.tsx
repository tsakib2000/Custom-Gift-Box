import Link from "next/link";

function Anouncement() {
  return (
    <div className="w-full bg-[#262626] text-white text-[13px] uppercase tracking-wide py-2 px-4 text-center">
      Choose the box, the gifts and the card |{" "}
      <Link href="/custom-box" className="underline hover:opacity-80 transition">
        Build a box
      </Link>
    </div>
  );
}

export default Anouncement;
