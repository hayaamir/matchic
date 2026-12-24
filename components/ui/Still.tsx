import Image from "next/image";

import cards from "@/public/objects/cards.webp";
import chuppah from "@/public/objects/chuppah.webp";
import cups from "@/public/objects/cups.webp";
import letter from "@/public/objects/letter.webp";
import phones from "@/public/objects/phones.webp";

const objects = { cards, chuppah, cups, letter, phones };

type StillProps = { name: keyof typeof objects; className?: string };

// The objects of a matchmaker's day, in the colours of the brand. Decoration only.
export const Still = ({ name, className }: StillProps) => {
  return <Image src={objects[name]} alt="" sizes="(min-width: 1024px) 600px, 90vw" className={className} />;
};
