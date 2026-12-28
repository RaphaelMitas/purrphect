import { Cat } from "@purrphect/web/cat";
import Image from "next/image";
import { PROJECTS } from "../projects";

export default function Home() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col items-center px-4 pt-12 pb-8 sm:px-6 sm:pt-20">
      <div className="flex size-56 items-center justify-center rounded-full dark:bg-foreground sm:size-72">
        <Cat look="pride" size={208} className="h-auto w-40 motion-safe:animate-bob sm:w-52" />
      </div>
      <h1 className="mt-6 font-extrabold text-5xl tracking-tight sm:text-7xl">Purrphect</h1>
      <p className="mt-4 text-center text-foreground/70 text-lg sm:text-xl">Small, cute apps, all in one place.</p>
      <ul className="mt-12 grid w-full max-w-md gap-4 lg:max-w-none lg:grid-cols-3">
        {PROJECTS.map((project) => (
          <li key={project.url}>
            <a
              href={project.url}
              className="flex h-full items-center gap-4 rounded-3xl bg-card p-5 transition-transform hover:-translate-y-0.5"
            >
              <Image src={project.icon} alt="" width={72} height={72} className="size-18 shrink-0 rounded-2xl" />
              <span>
                <span className="block font-extrabold text-xl">{project.name}</span>
                <span className="block text-foreground/70">{project.description}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
