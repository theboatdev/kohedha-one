import Image from 'next/image';
import { container, section } from './ui';

type Quote = {
  quote: string;
  name: string;
  eventAndDate: string;
  photo: { src: string; width: number; height: number };
};

// Stays null, and the section hidden, until a client approves their words and
// there is a real photo of our gate. Never fill this with a placeholder.
const testimonial = null as Quote | null;

export function Testimonial() {
  if (!testimonial) return null;
  return (
    <section className={`${section} bg-cream`}>
      <div className={`${container} flex flex-wrap items-center gap-x-16 gap-y-9`}>
        <Image
          {...testimonial.photo}
          alt="Our gate at a real event"
          className="aspect-[4/3] min-w-0 flex-[1_1_320px] rounded-panel object-cover"
        />
        <figure className="min-w-0 flex-[1_1_380px]">
          <blockquote className="text-[clamp(24px,2.8vw,34px)] font-bold leading-[1.3]">
            {testimonial.quote}
          </blockquote>
          <figcaption className="mt-[18px]">
            {testimonial.name}, {testimonial.eventAndDate}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
