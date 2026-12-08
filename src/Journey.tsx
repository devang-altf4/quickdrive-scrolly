import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from './animation';
import { chapters, dial, reservations, whatsappQuote } from './content';
import { connectFilm, loadManifest, type Manifest, type Orientation } from './film-engine';

function useMedia(query: string) {
  const [matched, setMatched] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const media = matchMedia(query);
    const update = () => setMatched(media.matches);
    media.addEventListener('change', update);
    update();
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matched;
}

type Device = Navigator & { deviceMemory?: number; connection?: EventTarget & { saveData?: boolean; effectiveType?: string } };

function useBasicDevice() {
  const device = navigator as Device;
  const check = () => !window.createImageBitmap || !window.ResizeObserver || (device.deviceMemory ?? 8) <= 2 ||
    (device.hardwareConcurrency || 8) <= 2 || !!device.connection?.saveData ||
    ['slow-2g', '2g'].includes(device.connection?.effectiveType ?? '');
  const [basic, setBasic] = useState(check);
  useEffect(() => {
    const update = () => setBasic(check());
    device.connection?.addEventListener('change', update);
    return () => device.connection?.removeEventListener('change', update);
  });
  return basic;
}

function Words({ text }: { text: string }) {
  return <span className="words" aria-label={text}>{text.split(' ').map((word, index) =>
    <span className="word" aria-hidden="true" key={index}>{word}</span>)}</span>;
}

export default function Journey() {
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const portrait = useMedia('(orientation: portrait)');
  const basic = useBasicDevice();
  const orientation: Orientation = portrait ? 'portrait' : 'landscape';
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [failed, setFailed] = useState<Orientation | null>(null);
  const [loaded, setLoaded] = useState(0);
  const [chapter, setChapter] = useState(0);
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const progressBar = useRef<HTMLSpanElement>(null);
  const jumpTarget = useRef<ScrollTrigger | null>(null);
  const motion = !reduced && !basic && manifest !== null && failed !== orientation;

  useEffect(() => {
    const controller = new AbortController();
    void loadManifest(controller.signal).then(setManifest).catch(() => {});
    return () => controller.abort();
  }, []);

  useLayoutEffect(() => {
    if (!root.current || !canvas.current || !manifest || !motion) return;
    const section = root.current;
    const surface = canvas.current;
    const sequence = manifest[orientation];
    const starts = sequence.chapterStarts.map(value => value / (sequence.count - 1));
    setLoaded(0);
    const film = connectFilm(surface, orientation, sequence, setLoaded, () => setFailed(orientation));
    if (!film) return;
    let activeChapter = -1;
    const captions = Array.from(section.querySelectorAll<HTMLElement>('.caption'));
    const captionsWords = captions.map(caption => caption.querySelectorAll('.word'));
    const captionsDetails = captions.map(caption => caption.querySelectorAll('.chapter-label, .chapter-detail'));
    const change = (index: number) => {
      if (index === activeChapter) return;
      if (activeChapter >= 0) {
        const previous = activeChapter;
        gsap.killTweensOf([...captionsWords[previous], ...captionsDetails[previous]]);
        gsap.to(captionsWords[previous], { y: -19, opacity: 0, filter: 'blur(5px)', duration: 0.22, stagger: 0.014, overwrite: true });
        gsap.to(captionsDetails[previous], { y: -9, opacity: 0, duration: 0.19, overwrite: true });
      }
      activeChapter = index;
      setChapter(index);
      gsap.fromTo(captionsWords[index], { y: 22, opacity: 0, filter: 'blur(8px)' },
        { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.62, stagger: 0.045, ease: 'power3.out', overwrite: true });
      gsap.fromTo(captionsDetails[index], { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, delay: 0.13, ease: 'power2.out', overwrite: true });
    };

    const update = (trigger: ScrollTrigger) => {
      const progress = trigger.progress;
      if (progressBar.current) progressBar.current.style.transform = 'scaleX(' + progress + ')';
      film.update(progress, trigger.isActive || progress === 0 || progress === 1);
      let index = 0;
      for (let next = 1; next < starts.length && progress + 0.0001 >= starts[next]; next++) index = next;
      change(index);
    };

    const animation = gsap.context(() => {
      gsap.set([...captionsWords, ...captionsDetails].flatMap(nodes => [...nodes]), { opacity: 0 });
      jumpTarget.current = ScrollTrigger.create({
        trigger: section, start: 'top top', end: 'bottom bottom', onUpdate: update, onRefresh: update,
      });
      update(jumpTarget.current);
    }, section);

    return () => {
      film.destroy();
      gsap.killTweensOf([...captionsWords, ...captionsDetails].flatMap(nodes => [...nodes]));
      animation.revert();
      jumpTarget.current = null;
    };
  }, [manifest, motion, orientation]);

  return <section className={motion ? 'journey journey-motion' : 'journey journey-static'} ref={root} aria-label="The Quick Drive journey">
    <div className="journey-stage">
      <div className="film-surface" aria-hidden="true">
        <img key={manifest?.poster} className="film-poster" src={manifest?.poster ?? '/film/poster.webp'} alt="" onError={event => { event.currentTarget.hidden = true; }} />
        {motion && <canvas ref={canvas} />}
      </div>
      {motion && <>
        <div className="journey-progress" aria-hidden="true"><span ref={progressBar} /></div>
        <nav className="chapter-rail" aria-label="Journey chapters">
          {chapters.map(({ id, label }, index) => <a key={id} href={'#' + id} aria-current={chapter === index ? 'step' : undefined}
            onClick={event => {
              const trigger = jumpTarget.current;
              if (!trigger || !manifest) return;
              event.preventDefault();
              const sequence = manifest[orientation];
              const position = sequence.chapterStarts[index] / (sequence.count - 1);
              window.scrollTo({ top: Math.ceil(trigger.start + position * (trigger.end - trigger.start)), behavior: 'smooth' });
            }}><span>{label}</span><i /></a>)}
        </nav>
        {loaded < 100 && <div className="film-loader" role="progressbar" aria-label="Film frames loaded" aria-valuenow={loaded}>
          <img src="/img/favicon.png" alt="" /><span>{loaded}%</span>
        </div>}
      </>}
      <div className="caption-list">
        {chapters.map(({ id, label, title, accent, copy }, index) => {
          const Heading = index === 0 ? 'h1' : 'h2';
          const visible = !motion || chapter === index;
          return <article id={id} key={id} className={`caption caption-${index} ${visible ? 'is-active' : ''}`} inert={!visible} aria-hidden={!visible || undefined}>
            <p className="chapter-label"><span>0{index + 1}</span> <i /> {label}</p>
            <Heading aria-label={title + " " + accent}><Words text={title} /><em><Words text={accent} /></em></Heading>
            <div className="chapter-detail">{copy ? <p>{copy}</p> : <div className="hero-actions">
              <a className="button button-primary" href={whatsappQuote}>WhatsApp quote <span aria-hidden="true">↗</span></a>
              <a className="button button-outline" href={dial(reservations)}>Call {reservations}</a>
            </div>}</div>
          </article>;
        })}
      </div>
      <a className="journey-fleet" href="#fleet">Explore the fleet <span aria-hidden="true">↓</span></a>
    </div>
  </section>;
}
