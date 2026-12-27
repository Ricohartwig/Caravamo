import type { Category } from "@/lib/vehicle";

/**
 * Seitenansichten im Maßstab 1 Einheit = 1 cm. Fahrtrichtung rechts, Boden bei y = 0.
 * Dadurch lassen sich Fahrzeuge unterschiedlicher Klassen direkt nebeneinander vergleichen.
 */
export type Paint = { body: string; accent: string; glass?: string };

export const TYPICAL_SIZE: Record<Category, { length: number; height: number }> = {
  campingbus: { length: 490, height: 199 },
  kastenwagen: { length: 599, height: 261 },
  teilintegriert: { length: 696, height: 288 },
  vollintegriert: { length: 734, height: 294 },
  alkoven: { length: 699, height: 312 },
  wohnwagen: { length: 730, height: 260 },
};

const GLASS = "#22333f";
const TRIM = "#2b3942";

const wheel = (x: number, r = 35) =>
  `<circle cx="${x}" cy="${-r}" r="${r}" fill="#1d262d"/><circle cx="${x}" cy="${-r}" r="${r * 0.6}" fill="#aab6bd"/><circle cx="${x}" cy="${-r}" r="${r * 0.46}" fill="#7c8b94"/><circle cx="${x}" cy="${-r}" r="${r * 0.16}" fill="#e3e9ec"/>`;
const arch = (x: number, r = 44, base = -30) =>
  `<path d="M${x - r} ${base}a${r} ${r} 0 0 1 ${2 * r} 0z" fill="#18222a"/>`;
const win = (x: number, y: number, w: number, h: number, r = 8) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${GLASS}"/><path d="M${x + w * 0.52} ${y + 3}h${w * 0.2}l${-h * 0.42} ${h - 6}h${-w * 0.2}z" fill="#fff" opacity=".1"/>`;
const door = (x: number, top: number, w = 62, bottom = -40) =>
  `<rect x="${x}" y="${top}" width="${w}" height="${bottom - top}" rx="7" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="2"/><rect x="${x + 6}" y="${(top + bottom) / 2}" width="11" height="5" rx="2" fill="${TRIM}"/>`;
const awning = (x: number, y: number, w: number) =>
  `<rect x="${x}" y="${y}" width="${w}" height="11" rx="5" fill="#eef2f4" stroke="#000" stroke-opacity=".16" stroke-width="1.5"/>`;
const taillight = (x: number, y: number, h = 30) => `<rect x="${x}" y="${y}" width="7" height="${h}" rx="3" fill="#c2402f"/>`;

/** Fahrerhaus eines Transporters, Vorderkante bei x. Wird von mehreren Aufbauarten geteilt. */
const cab = (x: number, p: Paint, backX: number, roofY = -212) => `
  <path d="M${backX} ${roofY}L${x - 158} ${roofY}Q${x - 146} ${roofY} ${x - 138} ${roofY + 10}L${x - 84} -138L${x - 26} -118Q${x - 5} -110 ${x - 2} -84L${x} -46Q${x} -30 ${x - 14} -30L${backX} -30Z" fill="${p.body}"/>
  <path d="M${x - 212} ${roofY + 22}H${x - 154}Q${x - 148} ${roofY + 22} ${x - 144} ${roofY + 28}L${x - 98} -136Q${x - 96} -130 ${x - 103} -130H${x - 212}Z" fill="${GLASS}"/>
  <path d="M${x - 136} ${roofY + 14}L${x - 86} -139L${x - 78} -136L${x - 131} ${roofY + 9}Z" fill="${GLASS}"/>
  <path d="M${x - 218} ${roofY + 16}V-40H${x - 128}" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="2"/>
  <rect x="${x - 206}" y="-116" width="14" height="5" rx="2" fill="${TRIM}"/>
  <path d="M${x - 40} -104Q${x - 14} -102 ${x - 7} -84L${x - 36} -88Z" fill="#fdf6df" stroke="#000" stroke-opacity=".2" stroke-width="1.5"/>
  <path d="M${x - 40} -58H${x - 1}V-44Q${x - 1} -30 ${x - 14} -30H${x - 40}Z" fill="${TRIM}"/>
  <path d="M${x - 110} -148q14 -3 15 9v20h-13z" fill="${TRIM}"/>`;

const shade = (d: string) => `<path d="${d}" fill="#0b1a24" opacity=".09"/>`;

const DRAW: Record<Category, (p: Paint) => string> = {
  kastenwagen: (p) => `
    <path d="M8 -46L4 -80L9 -236Q11 -257 32 -258H405Q432 -257 447 -243L516 -141L574 -120Q595 -111 598 -86V-46Q598 -30 584 -30H22Q9 -30 8 -46Z" fill="${p.body}"/>
    ${shade("M8 -46L6 -96H597L598 -46Q598 -30 584 -30H22Q9 -30 8 -46Z")}
    <path d="M6 -112L5.500 -96H596L590 -106L560 -112Z" fill="${p.accent}"/>
    ${awning(70, -262, 330)}
    ${win(44, -206, 122, 58)}${win(258, -206, 118, 58)}
    <path d="M182 -236V-40H398V-236Z" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="2"/><path d="M60 -126H182" stroke="#000" stroke-opacity=".22" stroke-width="3"/>
    <rect x="378" y="-128" width="13" height="6" rx="2" fill="${TRIM}"/>
    <path d="M412 -204H446Q453 -204 457 -198L496 -146Q500 -138 491 -138H412Z" fill="${GLASS}"/><path d="M462 -224L519 -141L528 -138L468 -219L450 -240Z" fill="${GLASS}"/>
    <path d="M406 -222V-40H470" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="2"/><rect x="414" y="-122" width="14" height="5" rx="2" fill="${TRIM}"/>
    <path d="M488 -152q14 -3 15 9v20h-13z" fill="${TRIM}"/>
    <path d="M556 -108Q584 -104 591 -84L560 -90Z" fill="#fdf6df" stroke="#000" stroke-opacity=".2" stroke-width="1.5"/><path d="M558 -58H598V-46Q598 -30 584 -30H558Z" fill="${TRIM}"/>
    ${taillight(5, -150, 46)}${arch(126)}${arch(494)}${wheel(126)}${wheel(494)}`,

  campingbus: (p) => `
    <path d="M60 -196L88 -232Q92 -238 100 -238H300Q308 -238 306 -230L300 -196Z" fill="#dfe5e8"/><path d="M52 -198L86 -244Q92 -250 102 -250H316Q326 -250 320 -240L300 -198Z" fill="${p.accent}" opacity=".95"/><path d="M96 -238H300L286 -204H74Z" fill="#f3f6f7" opacity=".9"/><path d="M130 -232h60l-6 20h-64z" fill="${GLASS}" opacity=".55"/>
    <path d="M6 -46L4 -92L16 -176Q20 -197 42 -198H318Q344 -197 360 -184L418 -124L470 -106Q487 -99 489 -80V-46Q489 -28 474 -28H20Q7 -28 6 -46Z" fill="${p.body}"/>
    <path d="M5 -106L4 -92L6 -46Q7 -28 20 -28H474Q489 -28 489 -46V-80Q487 -99 470 -106Z" fill="${p.accent}"/>
    ${shade("M6 -46L5 -66H489V-46Q489 -28 474 -28H20Q7 -28 6 -46Z")}
    <path d="M40 -178H150V-122H30Q30 -150 40 -178Z" fill="${GLASS}"/>${win(162, -178, 118, 56, 5)}
    <path d="M292 -178H322Q334 -177 342 -170L386 -126Q388 -122 382 -122H292Z" fill="${GLASS}"/><path d="M352 -178L404 -126L415 -122L362 -176Z" fill="${GLASS}"/>
    <path d="M156 -190V-36H286V-190M286 -36H372" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="2"/><rect x="266" y="-114" width="13" height="5" rx="2" fill="${TRIM}"/><rect x="294" y="-114" width="13" height="5" rx="2" fill="${TRIM}"/>
    <path d="M386 -136q13 -3 14 8v14h-12z" fill="${TRIM}"/>
    <path d="M452 -98Q476 -94 482 -78L456 -82Z" fill="#fdf6df" stroke="#000" stroke-opacity=".2" stroke-width="1.5"/><path d="M456 -52H489V-46Q489 -28 474 -28H456Z" fill="${TRIM}"/>
    ${taillight(5, -132, 34)}${arch(98, 42, -28)}${arch(398, 42, -28)}${wheel(98, 34)}${wheel(398, 34)}`,

  teilintegriert: (p) => `
    ${cab(696, p, 470)}
    <path d="M6 -44V-262Q6 -286 30 -286H500Q540 -286 566 -262L596 -222Q600 -212 590 -212H506L494 -196V-30H18Q6 -30 6 -44Z" fill="${p.body}"/>
    ${shade("M6 -44V-82H494V-30H18Q6 -30 6 -44Z")}
    <path d="M6 -132H494V-120H6ZM6 -112H494V-107H6Z" fill="${p.accent}"/>
    <path d="M524 -262Q550 -258 566 -238L576 -224H536Z" fill="${GLASS}"/>
    ${awning(120, -290, 330)}
    ${win(44, -222, 92, 50)}${win(218, -222, 84, 50)}${win(412, -222, 58, 50)}${door(330, -244)}${win(343, -226, 36, 52, 5)}
    <rect x="34" y="-98" width="104" height="58" rx="5" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="2"/>
    ${taillight(6, -108, 40)}${arch(196, 42)}${arch(596, 42)}${wheel(196)}${wheel(596)}`,

  vollintegriert: (p) => `
    <path d="M6 -44V-268Q6 -292 30 -292H640Q682 -290 700 -256L728 -150Q734 -128 734 -104V-48Q734 -30 718 -30H20Q6 -30 6 -44Z" fill="${p.body}"/>
    ${shade("M6 -44V-84H734V-48Q734 -30 718 -30H20Q6 -30 6 -44Z")}
    <path d="M6 -134H560Q610 -134 640 -112H733L734 -98H630Q600 -120 560 -120H6Z" fill="${p.accent}"/>
    <path d="M664 -262Q684 -258 692 -238L714 -152Q715 -146 708 -146H694Q686 -146 684 -154Z" fill="${GLASS}"/><path d="M572 -240H646Q652 -240 654 -234L674 -152Q675 -146 668 -146H572Q566 -146 566 -152V-234Q566 -240 572 -240Z" fill="${GLASS}"/>
    <path d="M684 -226h34q7 0 7 7v34q0 7 -8 6l-10 -2v-32h-23z" fill="${TRIM}"/>
    ${awning(120, -296, 390)}
    ${win(44, -226, 104, 52)}${win(232, -226, 96, 52)}${win(458, -226, 80, 52)}${door(372, -250)}${win(385, -232, 36, 54, 5)}
    <rect x="34" y="-102" width="112" height="62" rx="5" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="2"/>
    <path d="M700 -104Q724 -102 729 -86L704 -84Z" fill="#fdf6df" stroke="#000" stroke-opacity=".2" stroke-width="1.5"/><path d="M690 -58H734V-48Q734 -30 718 -30H690Z" fill="${TRIM}"/>
    ${taillight(6, -112, 44)}${arch(206, 42)}${arch(612, 42)}${wheel(206)}${wheel(612)}`,

  alkoven: (p) => `
    ${cab(699, p, 460)}
    <path d="M6 -44V-286Q6 -310 30 -310H574Q606 -310 618 -284L630 -246Q634 -226 612 -222L520 -212L492 -196V-30H18Q6 -30 6 -44Z" fill="${p.body}"/>
    ${shade("M6 -44V-82H492V-30H18Q6 -30 6 -44Z")}
    <path d="M6 -134H492V-120H6ZM6 -112H492V-107H6Z" fill="${p.accent}"/><path d="M506 -238H629L631 -230Q630 -224 612 -222L520 -212L500 -200Z" fill="${p.accent}"/>
    ${awning(120, -314, 330)}
    ${win(526, -288, 60, 32)}${win(44, -230, 92, 54)}${win(218, -230, 84, 54)}${win(408, -230, 62, 54)}${door(328, -254)}${win(341, -236, 36, 54, 5)}
    <rect x="34" y="-98" width="104" height="58" rx="5" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="2"/>
    ${taillight(6, -108, 40)}${arch(196, 42)}${arch(599, 42)}${wheel(196)}${wheel(599)}`,

  wohnwagen: (p) => `
    <path d="M596 -52L716 -44H728V-54H716L596 -72Z" fill="${TRIM}"/><path d="M676 -44V-14" stroke="${TRIM}" stroke-width="7"/><circle cx="676" cy="-11" r="11" fill="#1d262d"/><path d="M704 -54V-74" stroke="${TRIM}" stroke-width="6" stroke-linecap="round"/>
    <path d="M10 -52L4 -120Q4 -190 26 -236Q36 -258 62 -258H536Q566 -258 580 -236Q600 -196 610 -120L606 -56Q604 -36 588 -36H28Q12 -36 10 -52Z" fill="${p.body}"/>
    ${shade("M10 -52L7 -84H608L606 -56Q604 -36 588 -36H28Q12 -36 10 -52Z")}
    <path d="M4 -128H610L609 -108H5Z" fill="${p.accent}"/>
    <path d="M552 -232Q566 -230 572 -218L590 -162Q592 -152 582 -152H560Q552 -152 552 -160Z" fill="${GLASS}"/>
    <path d="M598 -108L640 -96Q648 -92 648 -84V-62Q648 -56 640 -56L606 -56Z" fill="${p.body}" stroke="#000" stroke-opacity=".12" stroke-width="2"/>
    ${awning(70, -262, 430)}
    ${win(46, -214, 116, 58)}${win(204, -214, 92, 58)}${win(430, -214, 96, 58)}${door(334, -238)}${win(347, -220, 36, 56, 5)}
    ${taillight(6, -106, 34)}${arch(292, 42, -36)}${wheel(292, 33)}`,
};

/** SVG-Gruppe ohne umschließendes <svg>. */
export const vehicleGroup = (category: Category, paint: Paint) => DRAW[category](paint);

export const DEFAULT_PAINT: Paint = { body: "#f4f6f7", accent: "#f0a51f" };
