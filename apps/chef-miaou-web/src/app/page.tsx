import Image from "next/image";

export default function Home() {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-10 text-center">
      <Image
        src="/chef.webp"
        alt="Chef Miaou, a blue cat with a moustache, a chef's hat and a red scarf"
        width={800}
        height={800}
        priority
        className="h-auto w-64 rounded-t-[8rem] rounded-b-3xl border-8 border-white shadow-2xl shadow-foreground/25 sm:w-80 sm:rounded-t-[10rem]"
      />
      <h1 className="text-6xl leading-none [word-spacing:0.12em] sm:text-8xl">Chef Miaou</h1>
      <p className="max-w-md text-balance text-lg sm:text-xl">
        One wheat field, one stove and a lot of cats. Help him run the best restaurant in France.
      </p>
      <p className="rounded-full bg-butter px-5 py-2 font-extrabold">Coming soon to iPhone and Android</p>
    </section>
  );
}
